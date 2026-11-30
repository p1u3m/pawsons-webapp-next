# Collectibles (สมุดสะสม) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Members get a 12-slot collection book for each of the 16 characters. Slots unlock from quiz results and from reading that character's posts, the database decides every unlock, and members see unearned slots as silhouettes.

**Architecture:** One migration adds three tables: the catalog `collectibles` (192 seeded rows), `collect_events` and `member_collectibles`. It also adds one private rule engine (`private.collect_progress(uid)`) and two member RPCs: `collect_record` and `collect_sync`. The web side is client-only on top of static pages. The quiz and a read tracker call `collect_record`, a layout-level provider announces new items, and the book UI calls `collect_sync`. Visitors who are not signed in see a sign-in card instead of the book, and nothing is recorded for them.

**Tech Stack:** Next.js 16 (App Router), Supabase Postgres + RLS, `@supabase/ssr` browser client, Tailwind v4, `@phosphor-icons/react`, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-collectibles-design.md`

## Global Constraints

- Members only: never call a collect RPC without a session. Visitors who are not signed in see the sign-in card (`/auth/google?next=<current path>`), not slots.
- Copy shown to users is Thai. No em dashes in code or copy. Character names stay English with `lang="en"`.
- Icons come from `@phosphor-icons/react` only. Styling uses Tailwind tokens from `DESIGN.md`. Reuse `FinchCard`/`FinchTitle`/`finchButton` from `src/components/finch/finch-ui.tsx`. Motion only on state changes.
- Class-string constants that server components import must not live in a `"use client"` file.
- `/characters/[type]` and `/contents/[id]` must stay static. The collection state loads in the browser.
- Every function is `security definer`, `set search_path = ''`, revoked from `public, anon, authenticated`, and granted to `authenticated` only where the plan says so.
- Earned items are never deleted when rules or content change.
- Days are counted in `Asia/Bangkok`: `(now() at time zone 'Asia/Bangkok')::date`.
- Migration naming, SQL tests ending in `TEST_OK`, the advisors and regenerating types all follow `CLAUDE.md` ("Supabase").

## Review Focus

1. A member does the quiz twice on the same day and gets a different type each time. Both types get their quiz slot, and no unique-key error reaches the user. (Task 1 test: two `quiz_result` events on one day.)
2. A member reloads a post, or reads it again the next day. The read count does not double, but the day count does go up. (Task 1 test.)
3. A network failure or a lost session during recording leaves the quiz still navigating, and the read page shows no error. (Task 3 test: route the RPC to a 500, and navigation still happens.)
4. A post is deleted after it was read: `content_id` becomes null, and that member's earned items stay. (Task 1 test.)
5. A visitor who is not signed in on `/collectibles/infp` sees the sign-in card with `next=/collectibles/infp`, and the page makes no RPC request. (Task 4 test.)

---

### Task 1: Database: tables, rule engine, RPCs

**Files:**
- Create: `supabase/migrations/<version>_collectibles.sql` (apply with MCP `apply_migration` named `collectibles`, then rename the file to the version `list_migrations` reports)
- Create: `supabase/tests/collectibles.sql`
- Modify: `src/lib/supabase/database.types.ts` (regenerate, then prettier)
- Test: `tests/collect-db.spec.ts`

**Interfaces:**
- Produces:
  - `public.collectibles(id text pk, character_type text, slot smallint, name text null, description text null, icon text not null, image_url text null, rule text, rule_value int null)`. Unique (`character_type`, `slot`). `rule` is checked to be one of `quiz_result|read_count|read_quote|read_all|visit_days|signup|coming_soon`. The id is `lower(type) || '-' || lpad(slot,2,'0')`, for example `infp-01`.
  - `public.collect_events(id bigint identity pk, user_id uuid fk profiles cascade, kind text check in ('quiz_result','read'), character_type text, content_id int null fk contents on delete set null, day date, created_at timestamptz)`, with unique (`user_id`, `kind`, `character_type`, `content_id`, `day`) `nulls not distinct`.
  - `public.member_collectibles(user_id uuid fk profiles cascade, collectible_id text fk collectibles on update cascade on delete cascade, earned_at timestamptz default now(), pk(user_id, collectible_id))`.
  - `private.collect_progress(uid uuid) returns table (collectible_id text, current int, target int, eligible boolean)`.
  - `private.collect_award(uid uuid) returns setof text`: inserts the eligible items that are not yet earned and returns only the ids it inserted.
  - `public.collect_record(kind text, character_type text default null, content_id int default null) returns setof public.collectibles`: the items newly earned by this call. Granted to `authenticated`.
  - `public.collect_sync() returns table (collectible_id text, current int, target int, earned_at timestamptz)`: awards first, then returns all 192 rows. Granted to `authenticated`.

- [ ] **Step 1: Write `supabase/tests/collectibles.sql`** in the same style as `supabase/tests/admin-delete-products.sql` (a `do $$` block, `set local role`, and `raise exception 'TEST_OK'`). It inserts its own posts for a scratch type with `situation_no` and `language`. A real type is fine as long as the test counts posts relative to the existing ones. Assertions:
  - `select count(*) from collectibles` = 192, 12 per type, and slots 10 to 12 are `coming_soon`.
  - As anon: `select` on `collectibles` works. `execute collect_record`/`collect_sync` fails with `insufficient_privilege`.
  - As member A: a direct `insert` into `collect_events` or `member_collectibles` fails.
  - `collect_record('quiz_result','INFP')` returns `infp-01`. Calling it again on the same day returns 0 rows and raises no error. `collect_record('quiz_result','ENTP')` the same day returns `entp-01`.
  - Read 1 INFP post: `infp-02` is earned. Reading the same post again leaves the `current` of `infp-02`/`infp-03` at 1. After 3 distinct posts `infp-03` is earned, and after 5 `infp-04`.
  - Read the INFP quote post: `infp-06` is earned.
  - Reading every INFP post in one language earns `infp-05`. Then insert a new INFP post in that language and call `collect_sync`: `infp-05` still has an `earned_at`, and its `current < target`.
  - Insert `read` events directly (as postgres) on 3 distinct `day`s: after `collect_sync`, `infp-07` is earned and `infp-08` is not.
  - `collect_sync` as a fresh member returns 192 rows, all 16 `*-09` rows are earned, and no `*-10..12` row is.
  - As postgres, `update collectibles set rule='signup' where id='infp-10'`, then `collect_sync` earns `infp-10`.
  - `collect_record('read', null, 999999999)` raises (unknown post). `collect_record('quiz_result','XXXX')` raises. `collect_record('nope')` raises.
  - Delete a post member A has read: A's `member_collectibles` count stays the same.
  - Member B's `select` on `member_collectibles`/`collect_events` sees none of A's rows.
  - Member: `update collectibles set name='x'` changes 0 rows. Admin: the same update changes 1 row.

- [ ] **Step 2: Run the test with MCP `execute_sql`.** Expected: an error saying the relation `collectibles` does not exist.

- [ ] **Step 3: Write and apply the migration.**
  - Tables, RLS and grants:
    - `collectibles`: select for `anon, authenticated`. Admin update through a `private.is_admin()` policy and `grant update (name, description, icon, image_url, rule, rule_value)`.
    - Events and members: select only own rows (`(select auth.uid()) = user_id or (select private.is_admin())`). No insert/update/delete grants.
    - Index `collect_events (user_id, character_type)`.
  - Seed with `generate_series` over the 16 types and the slot table below. The `icon` column holds the kebab-case Phosphor names that Task 2 maps:

    | slot | rule | rule_value | icon |
    | --- | --- | --- | --- |
    | 1 | quiz_result | | sparkle |
    | 2 | read_count | 1 | book-open |
    | 3 | read_count | 3 | books |
    | 4 | read_count | 5 | book-bookmark |
    | 5 | read_all | | trophy |
    | 6 | read_quote | | quotes |
    | 7 | visit_days | 3 | calendar-check |
    | 8 | visit_days | 7 | calendar-star |
    | 9 | signup | | gift |
    | 10 | coming_soon | | star |
    | 11 | coming_soon | | heart |
    | 12 | coming_soon | | flower |

  - Rule semantics in `collect_progress`. "Reads of T" means distinct `content_id` from `read` events whose post's `character_type` = T. Always join `contents` and never trust `collect_events.character_type` for reads.
    - `quiz_result`: target 1. current = 1 if any `quiz_result` event for T exists.
    - `read_count`: target `rule_value`. current = least(reads of T, target).
    - `read_quote`: target 1. current = 1 if any read of T has `category = 'quote'`.
    - `read_all`: for each language L that has posts of T, compare reads of T in L with the posts of T in L. Report the L with the highest current/target ratio. Eligible when current = target > 0 for any L.
    - `visit_days`: target `rule_value`. current = least(the count of distinct `day` over reads of T, target).
    - `signup`: current 1, target 1. `coming_soon`: current 0, target 0, never eligible.
  - `collect_record` checks its input and raises `22023` on bad input:
    - `kind` must be `quiz_result` or `read`.
    - For `quiz_result`, `character_type` must match `^[EI][SN][TF][JP]$`.
    - For `read`, the post must exist, and the post's own `character_type` is stored.
    - It inserts the event with `on conflict do nothing`, calls `collect_award(auth.uid())`, and returns the matching `collectibles` rows.
    - A null `auth.uid()` raises `42501`.

- [ ] **Step 4: Run `supabase/tests/collectibles.sql`.** Expected: `TEST_OK`. Then run the security and performance advisors. Expected: no new findings for these tables or functions.

- [ ] **Step 5: Regenerate the types.** Use MCP `generate_typescript_types`, write the result to `src/lib/supabase/database.types.ts`, then run `npx prettier --write src/lib/supabase/database.types.ts`.

- [ ] **Step 6: Write `tests/collect-db.spec.ts`.** Follow the style of `tests/supabase.spec.ts` and skip without env. Tests:
  - An anon `POST /rest/v1/rpc/collect_sync` answers 401 or 403.
  - With `createTestUser` + `signedInClient`: `rpc('collect_sync')` returns 192 rows and 16 earned `-09` rows. Then `rpc('collect_record', { kind: 'quiz_result', character_type: 'ISTP' })` returns `[{ id: 'istp-01', ... }]`.
  - Clean up with `deleteTestUser`.

- [ ] **Step 7: Run it.** Run `npx playwright test tests/collect-db.spec.ts`. Expected: PASS.

- [ ] **Step 8: Commit.** Commit the migration, the SQL test, the types and the spec with the message `Add the collectibles tables and rule engine`.

### Task 2: Client library: types, icons, hints, hook

**Files:**
- Create: `src/lib/collect/types.ts` (no `"use client"`)
- Create: `src/lib/collect/hints.ts` (no `"use client"`)
- Create: `src/components/collect/collect-icon.tsx`
- Create: `src/lib/collect/use-collection.ts` (`"use client"`)
- Test: `tests/collect-lib.spec.ts`

**Interfaces:**
- Consumes: the Task 1 RPCs and `Database` types. Also `useAuth()` from `src/lib/auth/use-auth.ts` and `createClient()` from `src/lib/supabase/client.ts`.
- Produces:
  - `type Collectible = Database["public"]["Tables"]["collectibles"]["Row"]`
  - `type SlotState = "earned" | "locked" | "soon"`
  - `type Slot = { item: Collectible; state: SlotState; current: number; target: number; earnedAt: string | null }`
  - `buildSlots(catalog: Collectible[], progress: { collectible_id: string; current: number; target: number; earned_at: string | null }[]): Map<string, Slot[]>`. The key is the upper-case type, and each value has 12 slots in slot order. A missing progress row means `locked` with 0/target. `rule = 'coming_soon'` without `earned_at` means `soon`.
  - `slotTitle(slot: Slot): string`. This is `item.name`, or `ของสะสมชิ้นที่ ${slot}` when the name is null.
  - `slotHint(slot: Slot, characterName: string): string`. The exact copy, where `left = target - current`:
    - `quiz_result`: `ทำควิซแล้วได้ผลเป็น ${name}`
    - `read_count`: `อ่านเรื่องของ ${name} อีก ${left} เรื่อง`
    - `read_quote`: `อ่านคำคมของ ${name}`
    - `read_all`: `อ่านเรื่องของ ${name} ให้ครบ (อีก ${left} เรื่อง)`
    - `visit_days`: `แวะมาอ่านเรื่องของ ${name} อีก ${left} วัน`
    - `signup`: `เปิดสมุดครั้งแรก`
    - `coming_soon`: `เร็ว ๆ นี้`
    - earned: `ได้เมื่อ ${date}` (`th-TH` date)
  - `CollectIcon({ name, earned, className })` maps the 12 icon names from the Task 1 table to `SparkleIcon`, `BookOpenIcon`, `BooksIcon`, `BookBookmarkIcon`, `TrophyIcon`, `QuotesIcon`, `CalendarCheckIcon`, `CalendarStarIcon`, `GiftIcon`, `StarIcon`, `HeartIcon` and `FlowerIcon`. An unknown name falls back to `StarIcon`. When `earned`, the icon is `weight="duotone"` in `text-(--house-ink)`. Otherwise it is `weight="fill"` in `text-ink-faint` (the silhouette).
  - `useCollection(): { status: "loading" | "guest" | "ready" | "error"; slots: Map<string, Slot[]>; refresh(): void }`:
    - It reads the catalog with `from('collectibles').select('*')` and the progress with `rpc('collect_sync')`.
    - It never calls the RPC while there is no user.

- [ ] **Step 1: Write `tests/collect-lib.spec.ts`.** Pure tests in the style of `tests/admin-lib.spec.ts`, using a small fixture catalog of 12 rows for `INFP`:
  - `buildSlots(...).get('INFP')` has 12 slots ordered 1 to 12.
  - A progress row with `earned_at` gives `earned`.
  - A `coming_soon` row without `earned_at` gives `soon`.
  - A row with no progress gives `locked`, with `current` 0.
  - `slotHint` for `read_count` with current 1 and target 3 equals `อ่านเรื่องของ Kumo อีก 2 เรื่อง`.
  - `slotTitle` with a null name equals `ของสะสมชิ้นที่ 4`.

- [ ] **Step 2: Run it.** Run `npx playwright test tests/collect-lib.spec.ts`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement** `types.ts` (with `buildSlots`), `hints.ts`, `collect-icon.tsx` and `use-collection.ts` to the interfaces above.

- [ ] **Step 4: Run the test.** Expected: PASS. `npm run typecheck` is clean.

- [ ] **Step 5: Commit.** Use the message `Add the collection client library`.

### Task 3: Recording: quiz, read tracker, "new item" announcer

**Files:**
- Create: `src/components/collect/collect-provider.tsx` (`"use client"`: context, the `recordActivity` helper and the toast)
- Create: `src/components/collect/read-tracker.tsx` (`"use client"`)
- Modify: `src/app/layout.tsx` (wrap `SiteShell` children in `CollectProvider`)
- Modify: `src/components/quiz/quiz.tsx:31-40` (record before `router.push`)
- Modify: `src/app/contents/[id]/page.tsx` (render `<ReadTracker contentId={post.id} />` inside the article)
- Test: `tests/collect-record.spec.ts`

**Interfaces:**
- Consumes: `collect_record` (Task 1), plus `Collectible`, `CollectIcon` and `slotTitle` (Task 2).
- Produces:
  - `useCollect(): { record(kind: "quiz_result" | "read", args: { characterType?: string; contentId?: number }): Promise<void> }`.
    - It does nothing when there is no session (checked with `supabase.auth.getSession()`).
    - It swallows every error.
    - It gives up after 1500 ms, so the quiz never waits longer than that.
    - Each item it returns is queued to the toast.
  - The toast is a fixed `role="status"` cream card in the Finch style. It shows `ได้ของใหม่!`, the `CollectIcon` (earned) and `slotTitle`, with a link `ดูสมุด` to `/collectibles/<type lower>`. It closes itself after 5 s and has a close button labelled `ปิด`. Because the provider lives in the layout, it survives the quiz's client navigation to `/results/[type]`.
  - `ReadTracker({ contentId })` calls `record('read', { contentId })` once, after the page has been visible for 4000 ms (it pauses while `document.visibilityState !== 'visible'`). It renders nothing.

- [ ] **Step 1: Write `tests/collect-record.spec.ts`.** It skips without env, and sets up `createTestUser` + `signInBrowser` in `beforeEach` and `deleteTestUser` in `afterEach`.
  - Signed in: answer all 7 quiz questions (reuse the steps from `tests/quiz.spec.ts`). Expect the URL `/results/*` and `getByRole('status')` to contain `ได้ของใหม่`.
  - Signed in: open the first post from `/contents`. After 5 s, expect a toast, and `signedInClient` `rpc('collect_sync')` shows `<type>-02` earned.
  - Visitor not signed in: complete the quiz. Expect the URL `/results/*`, and no request to `/rest/v1/rpc/collect_record` (check with `page.on('request')`).
  - Signed in with `page.route('**/rpc/collect_record', r => r.fulfill({ status: 500 }))`: the quiz still reaches `/results/*`.

- [ ] **Step 2: Run it.** Expected: FAIL (there is no toast).

- [ ] **Step 3: Implement the provider, the tracker and the two call sites.** The `quiz.tsx` `next()` becomes async: `await record("quiz_result", { characterType: type })` comes before `router.push`, and `setLeaving(true)` stays first.

- [ ] **Step 4: Run the test.** Expected: PASS. Also run `npx playwright test tests/quiz.spec.ts tests/contents.spec.ts`. Expected: PASS (no regressions).

- [ ] **Step 5: Commit.** Use the message `Record quiz results and reads as collection activity`.

### Task 4: Book UI and pages

**Files:**
- Create: `src/components/collect/book.tsx` (`"use client"`: `CollectionBook`, `SlotTile`, `SlotDialog`, `SignInCard`)
- Create: `src/components/collect/book-styles.ts` (class constants, not a client file)
- Create: `src/app/collectibles/page.tsx`, `src/app/collectibles/collection-overview.tsx` (client)
- Create: `src/app/collectibles/[type]/page.tsx`
- Create: `src/components/collect/character-collection.tsx` (client: the strip on the character page)
- Modify: `src/app/characters/[type]/page.tsx` (add a section after the "รู้จัก" section at line ~106)
- Modify: `src/app/account/account-view.tsx:103` (a `Row emoji=… label="สมุดสะสม" href="/collectibles"` above the orders row, using an existing `FluentEmojiName`)
- Modify: `scripts/check-design.allow.json` only if a deliberate arbitrary value is needed
- Test: `tests/collectibles.spec.ts`

**Interfaces:**
- Consumes: `useCollection`, `Slot`, `slotHint`, `slotTitle`, `CollectIcon` (Task 2), `characters`/`getCharacter`/`houseVars` (existing), `FinchCard`/`FinchTitle`/`finchButton`.
- Produces:
  - `CollectionBook({ type, slots, limit? })`:
    - It shows a cream `FinchCard` with five binder rings along the top in `--house-ink`, the heading `สมุดของ <span lang="en">{name}</span>` and the counter `n/12`.
    - The 3-column grid holds `SlotTile`s, and `limit={3}` shows only the first row (the strip).
  - `SlotTile` has three distinct looks:
    - earned: house tint background, coloured icon and the title.
    - locked: `bg-paper-soft`, the silhouette icon and the hint text. When `target > 1` it also shows a thin progress bar.
    - soon: a dashed `border-line-strong` and a `LockIcon` with the text `เร็ว ๆ นี้`.
  - Each tile is a `<button>` whose accessible name is `${slotTitle} ${state label}` (`ได้แล้ว` / `ยังไม่ได้` / `เร็ว ๆ นี้`). It opens `SlotDialog`, a native `<dialog>` with the title, the description, the hint or earned date, and for locked read rules a link `ไปอ่านเรื่องของ {name}` to `/contents?character=<type>`. Check the actual filter param in `contents-browser.tsx` and use it, falling back to the character page if there is none.
  - `SignInCard({ next })` shows the `Chibi`, `เข้าสู่ระบบเพื่อเริ่มสะสม`, one line of explanation, and `finchButton("accent")` linking to `/auth/google?next=${encodeURIComponent(next)}`.
  - `/collectibles` has the metadata title `สมุดสะสม` and a static shell. The client overview shows the total `n/192` and 16 `FinchLinkCard`s (Chibi, name, `n/12`) linking to `/collectibles/<type lower>`.
  - `/collectibles/[type]` has `generateStaticParams` (16 lower-case types), `dynamicParams = false`, `BackButton` to `/collectibles` and the full `CollectionBook`.
  - The character page section is titled `สมุดสะสม`. It renders `CharacterCollection` with `limit={3}` and a link `ดูทั้งหมด` to `/collectibles/<type>`.
  - Every collection view shows `SignInCard` for visitors who are not signed in and the all-silhouette grid while loading.

- [ ] **Step 1: Write `tests/collectibles.spec.ts`.**
  - Visitor not signed in at `/collectibles/infp`: `getByRole('link', { name: 'เข้าสู่ระบบ' })` has an href containing `next=%2Fcollectibles%2Finfp`, there is no `getByRole('button', { name: /ยังไม่ได้/ })`, and there is no request to `/rpc/`.
  - Visitor not signed in at `/characters/infp`: the section `สมุดสะสม` shows the sign-in card.
  - Signed in (test user) at `/collectibles/infp`: 12 slot buttons. The one named `/ได้แล้ว/` (the welcome gift, slot 9) is present, and 3 are named `/เร็ว ๆ นี้/`. Clicking slot 2 opens a dialog containing `อ่านเรื่องของ`.
  - Signed in at `/collectibles`: the text `16/192` (the 16 welcome gifts) and 16 links to `/collectibles/`.
  - Signed in at `/characters/infp`: 3 slot buttons and a link `ดูทั้งหมด`.
  - `PW_PROD=1` only: `GET /collectibles/zzzz` answers 404.

- [ ] **Step 2: Run it.** Expected: FAIL (404 on `/collectibles`).

- [ ] **Step 3: Implement the components, the pages and the two modifications** to the interfaces above.

- [ ] **Step 4: Run the test.** Expected: PASS. Also run `npx playwright test tests/characters.spec.ts tests/routes.spec.ts tests/auth.spec.ts`. Expected: PASS. If `routes.spec.ts` lists routes, add `/collectibles` there.

- [ ] **Step 5: Check by eye** in the preview at phone width (375) and desktop. The silhouettes must read as shapes, not blanks. The house colour follows each character.

- [ ] **Step 6: Commit.** Use the message `Add the collection book pages`.

### Task 5: Full checks

- [ ] **Step 1: Run the checks.** Run `npm run typecheck`, `npm run check:design`, `npm run test:scripts`, `npx prettier --check src tests scripts` and `npm run build`. Expected: all clean. The build output lists `/characters/[type]` and `/contents/[id]` as static/SSG (not `ƒ`), and `/collectibles/[type]` as SSG.
- [ ] **Step 2: Run the full suite.** Run `npm test`. Expected: PASS (the tests that use the database skip without `.env.local`).
- [ ] **Step 3: Check the 404.** Run `PW_PROD=1` against `next start -p 3100` for `tests/collectibles.spec.ts`. Expected: the 404 test passes.
- [ ] **Step 4: Commit any fixes.**
