# Pawsons rebuild Phase 3: Supabase ใหม่ + ล็อกอิน + เนื้อหา Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เปิดฐานข้อมูล Supabase ใหม่ที่สะอาด (โปรไฟล์ + เนื้อหา), ให้ล็อกอินด้วย Google ได้, และทำหน้า `/contents` กับ `/contents/[id]` ที่อ่านเนื้อหาจริง (ย้ายมา 13 รายการจากเว็บเดิม) โดย RLS ถูกต้องและ Supabase advisors สะอาด

**Architecture:** ตาราง `profiles`, `content_categories`, `contents` และ bucket `content-images` อยู่ใน migration ที่เก็บใน `supabase/migrations/` (ใช้ผ่าน MCP) การอ่านเนื้อหาสาธารณะใช้ Supabase client แบบไม่มีคุกกี้ (`createPublicClient`) เพื่อให้หน้าเป็น static + ISR (`revalidate = 300`) ส่วนล็อกอินใช้ Google OAuth แบบเปลี่ยนหน้าในหน้าต่างเดิม (`/auth/google` → Google → `/auth/callback`) ด้วย client แบบมีคุกกี้ (`@supabase/ssr`) ไม่มีโค้ดป๊อปอัป สถานะผู้ใช้บนเมนูอ่านจาก browser client ฝั่งไคลเอนต์ จึงไม่ทำให้หน้าสาธารณะกลายเป็น dynamic

**Tech Stack:** Next.js 16 (อ่าน `node_modules/next/dist/docs/` ก่อนใช้ API ที่ไม่แน่ใจ), React 19, Tailwind v4, `@supabase/supabase-js` ^2.117.0, `@supabase/ssr` ^0.12.7, Playwright, `node:test` (สำหรับสคริปต์)

**Spec:** [docs/superpowers/specs/2026-10-12-pawsons-rebuild-design.md](../specs/2026-10-12-pawsons-rebuild-design.md) (เฟส 3 และหัวข้อ "ข้อมูลและความปลอดภัย") การตัดสินใจเพิ่มเติมที่ผู้ใช้เลือกก่อนเขียนแผนนี้:

| เรื่อง | ตัดสินใจ |
| --- | --- |
| ล็อกอิน | Google อย่างเดียว, เปลี่ยนหน้าในหน้าต่างเดิม (ไม่มีป๊อปอัป) |
| `/contents` | ลิสต์เรียบ + ตัวกรองหมวด (ไม่มีช่องนิตยสาร 1-5 ไม่มี `featured_rank`) |
| ข้อมูลเดิม | ย้ายตอนทำเฟสนี้: **13 รายการ** (สถานการณ์ 6, คำคม 7) ส่วน 4 รายการที่ชื่อขึ้นต้น "[ทดสอบ]" (หมวด `testing`) เป็นข้อมูลทดสอบ ไม่ย้าย |
| โปรไฟล์ | เก็บเท่าที่จำเป็น (id, ชื่อ, รูป, role, เวลา) คอลัมน์ผลควิซเพิ่มในเฟส 5 ตอนทำ Coin |
| เมนู | แสดง Contents กับ Shop ไว้ตั้งแต่เฟส 2 ตอนนี้ Contents เปิดได้จริง Shop ยัง 404 จนถึงเฟส 4 |

## Global Constraints

- Next.js 16: `params` / `searchParams` เป็น Promise ต้อง `await`; Server Action ต้องตรวจผู้ใช้หรือ `isAdmin()` ก่อน แล้วจบด้วย `revalidatePath` (เฟสนี้ยังไม่มี mutation)
- Tailwind v4 เป็นระบบสไตล์เดียว; ใช้โทเค็นใน `DESIGN.md`; ใช้ซ้ำ `pill-button.tsx`, `paper-ui.tsx`, `tiles.tsx`, `card.tsx`, `states.tsx`, `character-ui.tsx` ก่อนเขียนใหม่; ค่าอิสระเฉพาะรูปทรงที่ตั้งใจและต้องอยู่ใน `scripts/check-design.allow.json`
- ไอคอนใช้ `@phosphor-icons/react` เท่านั้น; ฟอนต์ FC Iconic Rounded (เว็บ) ห้ามเพิ่มฟอนต์อื่น
- Motion: เปลี่ยนสถานะเท่านั้น ไม่มีอนิเมชันเพิ่ม
- ข้อความที่ผู้ใช้เห็นเป็นภาษาไทย ชื่อตัวละคร/บ้านเป็นอังกฤษ (`lang="en"`); **ห้ามใช้ em dash** ในโค้ดและข้อความ
- เส้นทางที่มี `generateStaticParams` ต้องคำนึงเรื่อง `dynamicParams` และ HTTP 404 (root `loading.tsx` ทำให้ `notFound()` เฉยๆ ตอบ 200 ได้): ทุกเส้นทางใหม่ต้องมีเทสต์ยืนยันสถานะ 404 จริง
- RLS เปิดทุกตารางใน `public` ตั้งแต่ migration แรก; การเช็กแอดมินใน policy ใช้ `(select private.is_admin())`; schema `private` ไม่เปิดผ่าน API; ฟังก์ชัน security definer ต้อง `set search_path = ''`
- `profiles` อ่านได้เฉพาะเจ้าของและแอดมิน; `contents` และ `content_categories` อ่านสาธารณะ; ไม่มีเส้นทาง API ที่เขียน `contents` ได้ (เขียนผ่าน service role เท่านั้น)
- trigger `handle_new_user` สร้างโปรไฟล์ตอนสมัคร; ผู้ใช้เปลี่ยน `role` ของตัวเองไม่ได้
- ชื่อไฟล์ migration ในโปรเจกต์ต้องตรงกับเวอร์ชันที่ MCP ให้ (ตรวจด้วย `list_migrations`); หลังใช้ต้องรัน advisors (security และ performance) ให้สะอาด
- ห้ามใส่คีย์ลับในโค้ด/แชต/คอมมิต: `.env.local` ถูก ignore (`.env*` ยกเว้น `.env.local.example`); `SUPABASE_SERVICE_ROLE_KEY` ใช้เฉพาะสคริปต์ใน `scripts/` ห้าม import จากโค้ดแอป
- ไฟล์ UI ไม่เกิน 500 บรรทัด; รูปแบบโค้ดผ่าน `prettier --check` (ความกว้าง 100)
- ก่อนจบทุก task: `npm run typecheck`, `npm run check:design`, `npm run test:scripts`, `npx prettier --check src tests scripts`; ก่อนจบเฟส เพิ่ม `npm run build` และ `npm test`
- ขั้นตอนที่ต้องให้ผู้ใช้ทำเอง (ห้ามกรอกแทน): อนุมัติค่าใช้จ่ายสร้างโปรเจกต์ Supabase, วาง `SUPABASE_SERVICE_ROLE_KEY` ลง `.env.local`, ตั้งค่า Google OAuth ใน Google Cloud และ Supabase Dashboard

## Review Focus

อินพุต/สถานการณ์ที่สเปกไม่ได้พูดถึงแต่น่าจะเจอ เรียงจากน่าเจอที่สุด แต่ละข้อมีเทสต์ใน task ที่กำกับ:

1. **id เนื้อหาที่ผิดรูป** (`/contents/abc`, `/contents/0`, `/contents/-1`, `/contents/99999999999`, `/contents/2147483648`) ต้องได้ HTTP **404** ไม่ใช่ 500 หรือหน้าว่าง (Task 8)
2. **โพสต์ที่ไม่มีรูปปก** (`cover_image_url` เป็น null) ต้องแสดงการ์ดที่อ่านได้พร้อมหน้าตัวละครแทน ไม่ใช่กรอบว่างหรือรูปเสีย (Task 7, ตัวอย่างใน `/design`)
3. **ไม่มี `.env.local`** (clone ใหม่) `npm run build` ต้องผ่าน, `/contents` ต้องแสดงสถานะว่างอย่างสุภาพ, `/auth/google` ต้องพาไป `/auth/complete?status=error` ไม่พัง (Task 6, 7, 9)
4. **พารามิเตอร์ `next` ที่เป็นอันตราย** (`//evil.com`, `/\evil`, `https://evil.com`, ค่าว่าง) ต้องถูกแทนด้วย `/` ไม่เกิด open redirect (Task 9)
5. **ผู้ใช้ Google ที่ไม่มีชื่อหรือรูป** (ไม่มี `full_name`/`name`/`avatar_url`) ต้องมีชื่อสำรอง (ส่วนหน้าอีเมล หรือ "เพื่อน") และตัวอักษรแทนรูป ไม่ว่างหรือ "undefined" (Task 10)
6. **ผู้ไม่ล็อกอินอ่านหรือเขียนข้อมูล** `profiles` ต้องอ่านไม่ได้, `contents` ต้องเขียนไม่ได้ทั้งแบบไม่ล็อกอินและแบบสมาชิกทั่วไป, สมาชิกเปลี่ยน `role` ตัวเองไม่ได้ (Task 2, 3, 4)

## File Structure

| ไฟล์ | หน้าที่ |
| --- | --- |
| `.env.local.example` | ชื่อตัวแปรสภาพแวดล้อม (ไม่มีค่า) |
| `supabase/migrations/<version>_profiles.sql` | schema `private`, `profiles`, `is_admin`, triggers, RLS |
| `supabase/migrations/<version>_contents.sql` | `content_categories`, `contents`, bucket `content-images`, RLS |
| `supabase/tests/profiles.sql`, `contents.sql` | SQL ทดสอบ RLS/trigger (รันผ่าน MCP `execute_sql`; จบด้วย `TEST_OK`) |
| `src/lib/supabase/env.ts` | อ่านค่า env สาธารณะ + `hasSupabase` |
| `src/lib/supabase/database.types.ts` | ชนิดที่สร้างจาก MCP `generate_typescript_types` |
| `src/lib/supabase/public.ts` | client แบบไม่มีคุกกี้ สำหรับอ่านข้อมูลสาธารณะ |
| `src/lib/supabase/server.ts` | client แบบมีคุกกี้ สำหรับ route handler ล็อกอิน |
| `src/lib/supabase/client.ts` | browser client |
| `src/lib/posts.ts` | ชนิด `ContentRow`/`CategoryRow`, `parseContentId`, `layoutOf` (ฟังก์ชันล้วน) |
| `src/lib/contents.ts` | `getCategories`, `getContents`, `getContent` (อ่านอย่างเดียว) |
| `scripts/lib/migrate-contents.mjs` + `scripts/migrate-contents.mjs` + `scripts/migrate-contents.test.mjs` | ย้ายเนื้อหา 13 รายการจากเว็บเดิม |
| `src/lib/auth/safe-next.ts`, `src/lib/auth/origin.ts`, `src/lib/auth/display.ts` | ฟังก์ชันล้วนของระบบล็อกอิน |
| `src/app/auth/google/route.ts`, `src/app/auth/callback/route.ts`, `src/app/auth/complete/page.tsx` | เส้นทางล็อกอิน |
| `src/lib/auth/use-auth.ts`, `src/components/navigation/auth-control.tsx` | สถานะผู้ใช้บนเมนู |
| `src/components/content-card.tsx`, `src/components/contents-browser.tsx` | การ์ดเนื้อหา + ตัวกรองหมวด |
| `src/app/contents/page.tsx`, `loading.tsx`, `src/app/contents/[id]/page.tsx`, `loading.tsx` | หน้าเนื้อหา |
| `tests/helpers/env.ts`, `tests/supabase.spec.ts`, `tests/contents.spec.ts`, `tests/auth.spec.ts`, `tests/posts.spec.ts` | เทสต์ Playwright |

---

### Task 1: โปรเจกต์ Supabase ใหม่ + ค่า env + Google OAuth (ขั้นที่ผู้ใช้ต้องอนุมัติ)

**Files:**
- Create: `.env.local.example`
- Create (ไม่ commit): `.env.local`

**Interfaces:**
- Produces: ตัวแปรสภาพแวดล้อม `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`; project ref ของโปรเจกต์ใหม่ (ใช้เป็น `project_id` ใน MCP ทุก task ต่อไป)

- [ ] **Step 1: หาองค์กรและค่าใช้จ่าย แล้วหยุดรอผู้ใช้อนุมัติ**

เรียก MCP `list_organizations`, แล้ว `get_cost` (type `project`, `organization_id` จากข้อแรก) แจ้งผู้ใช้เป็นข้อความว่าโปรเจกต์ใหม่คิดเงินเท่าไร (หรือไม่เสียเงินถ้าอยู่ในโควตา) **ห้ามไปต่อจนกว่าผู้ใช้ตอบ "อนุมัติ" ในแชต** ไม่มีการยืนยันแบบอ้อม

- [ ] **Step 2: สร้างโปรเจกต์**

หลังผู้ใช้อนุมัติ เรียก `confirm_cost` เพื่อรับ confirmation id แล้ว `create_project` ด้วย `name: "pawsons"`, `organization_id`, `region: "ap-northeast-1"` (ภูมิภาคเดียวกับเว็บเดิม), `confirm_cost_id` รอจน `get_project` รายงาน `status: "ACTIVE_HEALTHY"`

- [ ] **Step 3: อ่านค่าสาธารณะ**

เรียก `get_project_url` และ `get_publishable_keys` เก็บ URL กับ publishable key (ปลอดภัยที่จะเปิดเผย การเข้าถึงคุมด้วย RLS)

- [ ] **Step 4: เขียน `.env.local.example` และ `.env.local`**

`.env.local.example`:

```
# Public: safe to expose, access is enforced by RLS.
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

# Secret: used only by scripts in /scripts. Never import it from app code.
SUPABASE_SERVICE_ROLE_KEY=

# Temporary, for scripts/migrate-contents.mjs only (the old project's public values).
OLD_SUPABASE_URL=
OLD_SUPABASE_PUBLISHABLE_KEY=
```

`.env.local` ใส่ค่า URL กับ publishable key ของโปรเจกต์ใหม่ และ `OLD_SUPABASE_URL=https://nktculnbopusqruzazun.supabase.co` กับ `OLD_SUPABASE_PUBLISHABLE_KEY` ที่ได้จาก `get_publishable_keys` ของโปรเจกต์ `nktculnbopusqruzazun` (เปลี่ยน `project_id` ของ MCP เป็นโปรเจกต์เดิมเฉพาะการอ่านค่านี้) ปล่อย `SUPABASE_SERVICE_ROLE_KEY=` ว่างไว้ให้ผู้ใช้กรอก

- [ ] **Step 5: ให้ผู้ใช้ทำ 2 อย่าง แล้วรอยืนยัน**

แจ้งผู้ใช้เป็นข้อความ (ผมกรอกแทนไม่ได้):
1. Supabase Dashboard → Project Settings → API Keys → คัดลอก **service_role** (secret) ไปวางใน `.env.local` ที่บรรทัด `SUPABASE_SERVICE_ROLE_KEY=`
2. เปิด Google ล็อกอิน: Google Cloud Console → APIs & Services → Credentials → Create OAuth client ID (Web application), Authorized redirect URI = `https://<project-ref>.supabase.co/auth/v1/callback` แล้วนำ Client ID/Secret ไปใส่ที่ Supabase Dashboard → Authentication → Sign In / Providers → Google (Enable) จากนั้น Authentication → URL Configuration: Site URL = `http://localhost:3000`, Redirect URLs เพิ่ม `http://localhost:3000/**` และ `http://localhost:3100/**`

- [ ] **Step 6: ตรวจว่า Google เปิดอยู่**

```bash
set -a; . ./.env.local; set +a
curl -s "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/settings" -H "apikey: $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" | grep -o '"google":[a-z]*'
```

Expected: `"google":true`  (ถ้าเป็น `false` ย้อนไปขั้น 5 ข้อ 2)

- [ ] **Step 7: Commit (เฉพาะไฟล์ตัวอย่าง)**

```bash
git status --short            # ต้องไม่เห็น .env.local
git add .env.local.example
git commit -m "Add the Supabase environment example for phase 3"
```

---

### Task 2: Migration `profiles` + ทดสอบ RLS/trigger

**Files:**
- Create: `supabase/migrations/<version>_profiles.sql` (`<version>` ได้จาก `list_migrations` หลังใช้ migration)
- Create: `supabase/tests/profiles.sql`

**Interfaces:**
- Produces: ตาราง `public.profiles(id, display_name, avatar_url, role, created_at, updated_at)`, ฟังก์ชัน `private.is_admin() returns boolean` (ใช้ใน policy ของตารางอื่นในเฟสถัดไป)

- [ ] **Step 1: เขียนเทสต์ SQL ก่อน (ต้องล้ม)**

`supabase/tests/profiles.sql` (รันผ่าน MCP `execute_sql`; บล็อกนี้สร้างผู้ใช้ทดสอบ ตรวจ แล้ว `raise exception 'TEST_OK'` เพื่อยกเลิกทุกอย่าง ถ้าเห็นข้อความอื่นแปลว่าเทสต์ล้ม):

```sql
-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'a@example.test',
     '{"full_name":"Test A","avatar_url":"https://example.test/a.png"}'),
    (b, 'authenticated', 'authenticated', 'b@example.test', '{}');

  -- 1. the trigger made both profiles; name and picture come from Google, defaults are safe
  assert (select display_name from public.profiles where id = a) = 'Test A', 'name copied';
  assert (select avatar_url from public.profiles where id = a) = 'https://example.test/a.png', 'avatar copied';
  assert (select role from public.profiles where id = a) = 'user', 'default role is user';
  assert (select display_name from public.profiles where id = b) is null, 'no name stays null';

  -- 2. a member sees only their own profile
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.profiles;
  assert n = 1, 'member sees exactly one profile, saw ' || n;

  -- 3. a member can rename themselves
  update public.profiles set display_name = 'Renamed' where id = a;
  assert (select display_name from public.profiles where id = a) = 'Renamed', 'own rename works';

  -- 4. a member cannot promote themselves
  begin
    update public.profiles set role = 'admin' where id = a;
    raise exception 'FAIL: member promoted themselves';
  exception when insufficient_privilege then
    null;
  end;

  -- 5. a member cannot touch someone else
  update public.profiles set display_name = 'Hacked' where id = b;
  execute 'reset role';
  assert (select display_name from public.profiles where id = b) is null, 'other profile untouched';

  -- 6. anonymous visitors cannot read profiles at all
  execute 'set local role anon';
  begin
    perform 1 from public.profiles limit 1;
    raise exception 'FAIL: anon read profiles';
  exception when insufficient_privilege then
    null;
  end;
  execute 'reset role';

  raise exception 'TEST_OK';
end $$;
```

- [ ] **Step 2: รันเทสต์ให้เห็นว่าล้ม**

MCP `execute_sql` ด้วยเนื้อหาไฟล์ข้างบน Expected: error เกี่ยวกับ `relation "public.profiles" does not exist` (ยังไม่มีตาราง)

- [ ] **Step 3: เขียน migration**

เนื้อหา SQL (ใช้ MCP `apply_migration` ชื่อ `profiles`):

```sql
-- Members: one row per auth user, created by a trigger.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Used by policies on every table that has admin-only rows.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

-- Only the owner and admins read a profile.
create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- API users may read, and may change only the name and picture.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;

-- Second lock: even a future broader grant cannot let a member change a role.
create function private.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and (select auth.uid()) is not null then
    raise exception 'role can only be changed by an administrator function'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function private.protect_profile_role() from public, anon, authenticated;

create trigger protect_profile_role
  before update on public.profiles
  for each row execute function private.protect_profile_role();

create function private.touch_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.touch_profile() from public, anon, authenticated;

create trigger touch_profile
  before update on public.profiles
  for each row execute function private.touch_profile();

-- New sign-ups get a profile with the name and picture Google shared.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
```

- [ ] **Step 4: เก็บไฟล์ migration ให้ชื่อตรงกับเวอร์ชันจริง**

MCP `list_migrations` อ่านเวอร์ชัน (เช่น `20261012153012`) แล้วบันทึก SQL ข้างบนเป็น `supabase/migrations/<version>_profiles.sql` (เนื้อหาเหมือนกันทุกตัวอักษร)

- [ ] **Step 5: รันเทสต์ให้ผ่าน**

MCP `execute_sql` ด้วย `supabase/tests/profiles.sql` Expected: error message `TEST_OK` (ข้อความอื่น = ล้ม อ่านข้อความ assert แล้วแก้ migration ด้วย migration ใหม่ ไม่แก้ไฟล์เดิมที่ใช้ไปแล้ว)

- [ ] **Step 6: advisors**

MCP `get_advisors` ชนิด `security` และ `performance` Expected: ไม่มี finding ระดับ ERROR/WARN เกี่ยวกับ `profiles` หรือ `private` (ถ้ามี แก้ด้วย migration ถัดไปพร้อมเทสต์)

- [ ] **Step 7: Commit**

```bash
git add supabase/migrations supabase/tests/profiles.sql
git commit -m "Add the profiles table with RLS, role protection and the sign-up trigger"
```

---

### Task 3: Migration `contents` + bucket `content-images`

**Files:**
- Create: `supabase/migrations/<version>_contents.sql`
- Create: `supabase/tests/contents.sql`

**Interfaces:**
- Consumes: `private.is_admin()` ไม่ใช้ในเฟสนี้ (ไม่มี policy เขียน)
- Produces: `public.content_categories(slug, label, layout, sort_order)`, `public.contents(id, category, character_type, situation_no, title, body_1, body_2, quote_author, cover_image_url, created_at)`, bucket สาธารณะ `content-images`

- [ ] **Step 1: เขียนเทสต์ SQL ก่อน**

`supabase/tests/contents.sql`:

```sql
-- Run with MCP execute_sql. Passing = error message "TEST_OK".
do $$
declare
  a uuid := gen_random_uuid();
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data)
    values (a, 'authenticated', 'authenticated', 'c@example.test', '{}');

  -- the two built-in categories exist
  assert (select count(*) from public.content_categories where slug in ('situation','quote')) = 2,
    'built-in categories';

  -- anonymous visitors can read both tables
  execute 'set local role anon';
  perform 1 from public.contents limit 1;
  perform 1 from public.content_categories limit 1;

  -- ...but cannot write
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'INTJ', 'x');
    raise exception 'FAIL: anon inserted a post';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';

  -- a signed-in member cannot write either
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  execute 'set local role authenticated';
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'INTJ', 'x');
    raise exception 'FAIL: member inserted a post';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.contents set title = 'x';
    raise exception 'FAIL: member updated posts';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.content_categories;
    raise exception 'FAIL: member deleted categories';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';

  -- the table refuses bad data even for the owner role
  begin
    insert into public.contents (category, character_type, title) values ('nope', 'INTJ', 'x');
    raise exception 'FAIL: unknown category accepted';
  exception when foreign_key_violation then null;
  end;
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'XXXX', 'x');
    raise exception 'FAIL: bad character type accepted';
  exception when check_violation then null;
  end;

  -- the image bucket is public for reading and has size and type limits
  assert (select public from storage.buckets where id = 'content-images'), 'bucket is public';
  assert (select file_size_limit from storage.buckets where id = 'content-images') = 5242880, 'bucket size limit';

  raise exception 'TEST_OK';
end $$;
```

- [ ] **Step 2: รันให้เห็นว่าล้ม**

MCP `execute_sql` Expected: error `relation "public.content_categories" does not exist`

- [ ] **Step 3: เขียนและใช้ migration (MCP `apply_migration` ชื่อ `contents`)**

```sql
-- Posts on /contents: one illustrated card in a category, told by one character.
create table public.content_categories (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  label text not null check (char_length(btrim(label)) between 1 and 40),
  -- situation: title + two lines. quote: the quote itself + its author.
  layout text not null default 'situation' check (layout in ('situation', 'quote')),
  sort_order smallint not null default 100
);

insert into public.content_categories (slug, label, layout, sort_order) values
  ('situation', 'สถานการณ์', 'situation', 10),
  ('quote', 'คำคม', 'quote', 20);

create table public.contents (
  id integer generated by default as identity primary key,
  category text not null references public.content_categories (slug)
    on update cascade on delete restrict,
  character_type text not null check (character_type ~ '^[EI][SN][TF][JP]$'),
  -- groups the same scenario across characters (situation posts)
  situation_no smallint check (situation_no > 0),
  -- the situation title, or the quote itself
  title text not null check (char_length(btrim(title)) > 0),
  body_1 text,
  body_2 text,
  quote_author text,
  -- null = the post is waiting for its picture
  cover_image_url text,
  created_at timestamptz not null default now()
);

create index contents_category_idx on public.contents (category);

alter table public.content_categories enable row level security;
alter table public.contents enable row level security;

create policy content_categories_select_public on public.content_categories
  for select to anon, authenticated using (true);
create policy contents_select_public on public.contents
  for select to anon, authenticated using (true);

-- Read-only through the API. Writes use the service role (scripts now, admin in phase 6).
revoke all on public.content_categories, public.contents from anon, authenticated;
grant select on public.content_categories, public.contents to anon, authenticated;

-- Cover pictures: public to read, no policy for writing (service role only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content-images', 'content-images', true, 5242880,
        '{image/jpeg,image/png,image/webp,image/gif}')
on conflict (id) do nothing;
```

- [ ] **Step 4: เก็บไฟล์ migration ให้ตรงเวอร์ชัน**

`list_migrations` → บันทึกเป็น `supabase/migrations/<version>_contents.sql` (เนื้อหาเหมือนกัน)

- [ ] **Step 5: รันเทสต์ให้ผ่าน + advisors**

`execute_sql` ด้วย `supabase/tests/contents.sql` Expected: `TEST_OK` จากนั้น `get_advisors` (security, performance) ไม่มี WARN/ERROR ใหม่

- [ ] **Step 6: Commit**

```bash
git add supabase/migrations supabase/tests/contents.sql
git commit -m "Add contents, categories and the content-images bucket (read-only API)"
```

---

### Task 4: Supabase clients, ชนิดข้อมูล และเทสต์ RLS ผ่าน REST

**Files:**
- Modify: `package.json` (ติดตั้งแพ็กเกจ)
- Create: `src/lib/supabase/env.ts`, `public.ts`, `server.ts`, `client.ts`, `database.types.ts`
- Modify: `next.config.ts`
- Create: `tests/helpers/env.ts`, `tests/supabase.spec.ts`

**Interfaces:**
- Produces: `supabaseUrl`, `supabaseKey`, `hasSupabase` (env.ts); `createPublicClient(): SupabaseClient<Database> | null`; `createClient(): Promise<SupabaseClient<Database> | null>` (server.ts); `createClient(): SupabaseClient<Database> | null` (client.ts); ชนิด `Database`

- [ ] **Step 1: ติดตั้ง**

```bash
npm install @supabase/supabase-js@^2.117.0 @supabase/ssr@^0.12.7
```

- [ ] **Step 2: เขียนเทสต์ RLS ผ่าน REST ก่อน**

`tests/helpers/env.ts`:

```ts
import { existsSync } from "node:fs";

/** Playwright does not read .env.local; the Next dev server does. Load it for the spec files. */
export function loadSupabaseEnv() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}
```

`tests/supabase.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

const headers = () => ({ apikey: key!, Authorization: `Bearer ${key}` });

test("anonymous visitors cannot read profiles", async ({ request }) => {
  const res = await request.get(`${url}/rest/v1/profiles?select=id`, { headers: headers() });
  expect([401, 403]).toContain(res.status());
});

test("anonymous visitors can read categories and contents", async ({ request }) => {
  const cats = await request.get(`${url}/rest/v1/content_categories?select=slug`, { headers: headers() });
  expect(cats.status()).toBe(200);
  const slugs = (await cats.json()).map((c: { slug: string }) => c.slug);
  expect(slugs).toEqual(expect.arrayContaining(["situation", "quote"]));
  const posts = await request.get(`${url}/rest/v1/contents?select=id`, { headers: headers() });
  expect(posts.status()).toBe(200);
});

test("anonymous visitors cannot write contents or categories", async ({ request }) => {
  const post = await request.post(`${url}/rest/v1/contents`, {
    headers: { ...headers(), "Content-Type": "application/json" },
    data: { category: "situation", character_type: "INTJ", title: "x" },
  });
  expect([401, 403]).toContain(post.status());
  const cat = await request.delete(`${url}/rest/v1/content_categories?slug=eq.quote`, { headers: headers() });
  expect([401, 403]).toContain(cat.status());
});

test("the cover image bucket is public for reading", async ({ request }) => {
  // A file that does not exist answers 400/404 from the storage API, never 401/403.
  const res = await request.get(`${url}/storage/v1/object/public/content-images/posts/does-not-exist.jpg`);
  expect([400, 404]).toContain(res.status());
});
```

- [ ] **Step 3: รันให้เห็นว่ายังผ่าน/ล้มตามจริง**

Run: `npx playwright test tests/supabase.spec.ts` (ต้องมี dev server ว่างที่พอร์ต 3100 หรือหยุด dev server อื่นก่อน; ไม่ได้ใช้เบราว์เซอร์จริง) Expected: PASS ทั้ง 4 (เทสต์นี้ตรวจ migration ของ Task 2-3 ที่ใช้แล้ว ถ้าล้มแปลว่า RLS ผิด ให้กลับไปแก้ migration ก่อนทำต่อ)

- [ ] **Step 4: เขียน clients**

`src/lib/supabase/env.ts`:

```ts
/**
 * Public Supabase settings. Both values are safe to expose: access is enforced
 * by RLS. They are undefined on a fresh clone without .env.local.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
```

`src/lib/supabase/public.ts`:

```ts
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseKey, supabaseUrl } from "./env";

/**
 * A client without cookies, for public reads. Pages that only use this stay
 * static (and revalidate), because nothing here touches the request.
 */
export function createPublicClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient<Database>(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
```

`src/lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { supabaseKey, supabaseUrl } from "./env";

/** A client that reads and writes the session cookies. For route handlers and actions. */
export async function createClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  const cookieStore = await cookies();
  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component: the cookies cannot be set here.
        }
      },
    },
  });
}
```

`src/lib/supabase/client.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabaseKey, supabaseUrl } from "./env";

/** The browser client, or null when the project is not configured. */
export function createClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}
```

- [ ] **Step 5: สร้างชนิดข้อมูล**

MCP `generate_typescript_types` (โปรเจกต์ใหม่) แล้วบันทึกผลลัพธ์ทั้งหมดเป็น `src/lib/supabase/database.types.ts` จากนั้น `npx prettier --write src/lib/supabase/database.types.ts`

- [ ] **Step 6: ให้ `next/image` โหลดรูปจาก Storage**

`next.config.ts`:

```ts
import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // Hide the dev "N" badge: it covers the mobile bottom nav.
  devIndicators: false,
  images: {
    // Cover pictures live in the public content-images bucket of the project.
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: "https",
            hostname: new URL(supabaseUrl).hostname,
            pathname: "/storage/v1/object/public/content-images/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
```

- [ ] **Step 7: ตรวจ**

Run: `npm run typecheck && npm run check:design && npx prettier --check src tests scripts next.config.ts` Expected: ผ่านทั้งหมด

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json src/lib/supabase next.config.ts tests/helpers tests/supabase.spec.ts
git commit -m "Add the Supabase clients, generated types and RLS tests over REST"
```

---

### Task 5: ย้ายเนื้อหา 13 รายการ + รูปปก

**Files:**
- Create: `scripts/lib/migrate-contents.mjs`, `scripts/migrate-contents.test.mjs`, `scripts/migrate-contents.mjs`
- Modify: `package.json` (`test:scripts` รันทุกไฟล์ `*.test.mjs`)

**Interfaces:**
- Produces (`scripts/lib/migrate-contents.mjs`): `shouldMigrate(row): boolean`, `coverPath(url: string | null): string | null`, `mapRow(row, newCoverUrl: string | null): NewRow` โดย `NewRow = { id, category, character_type, situation_no, title, body_1, body_2, quote_author, cover_image_url }`

- [ ] **Step 1: เขียนเทสต์หน่วยก่อน**

`scripts/migrate-contents.test.mjs`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { coverPath, mapRow, shouldMigrate } from "./lib/migrate-contents.mjs";

const situation = {
  id: 17,
  category: "situation",
  character_type: "INTJ",
  situation_no: 1,
  situation_title: "เมื่อ INTJ เจอคนโกหกต่อหน้า",
  body_1: "บรรทัดแรก",
  body_2: "บรรทัดสอง",
  quote_author: null,
  cover_image_url:
    "https://old.supabase.co/storage/v1/object/public/content-images/posts/situation-01-intj.jpg",
  featured_rank: null,
};

test("only real situations and quotes are migrated, never the test posts", () => {
  assert.equal(shouldMigrate(situation), true);
  assert.equal(shouldMigrate({ ...situation, category: "quote" }), true);
  assert.equal(shouldMigrate({ ...situation, category: "testing" }), false);
  assert.equal(
    shouldMigrate({ ...situation, situation_title: "[ทดสอบ] เมื่อ INTP ได้คำถาม" }),
    false,
  );
});

test("coverPath keeps the file path inside the bucket", () => {
  assert.equal(coverPath(situation.cover_image_url), "posts/situation-01-intj.jpg");
  assert.equal(coverPath(null), null);
  assert.equal(coverPath("https://example.com/other.jpg"), null);
});

test("mapRow renames the title, drops the magazine slot and turns empty text into null", () => {
  const quote = {
    ...situation,
    id: 19,
    category: "quote",
    situation_no: null,
    situation_title: "A quote",
    body_1: "",
    body_2: "",
    quote_author: "Someone",
    featured_rank: 2,
  };
  assert.deepEqual(mapRow(quote, "https://new.supabase.co/x.jpg"), {
    id: 19,
    category: "quote",
    character_type: "INTJ",
    situation_no: null,
    title: "A quote",
    body_1: null,
    body_2: null,
    quote_author: "Someone",
    cover_image_url: "https://new.supabase.co/x.jpg",
  });
});

test("a post without a cover stays without one", () => {
  assert.equal(mapRow({ ...situation, cover_image_url: null }, null).cover_image_url, null);
});
```

- [ ] **Step 2: รันให้ล้ม**

Run: `node --test scripts/migrate-contents.test.mjs` Expected: FAIL (`Cannot find module './lib/migrate-contents.mjs'`)

- [ ] **Step 3: เขียนฟังก์ชันล้วน**

`scripts/lib/migrate-contents.mjs`:

```js
const BUCKET_MARKER = "/storage/v1/object/public/content-images/";

/** Real posts only: the old project also holds four "[ทดสอบ]" test posts. */
export function shouldMigrate(row) {
  return (
    (row.category === "situation" || row.category === "quote") &&
    !String(row.situation_title).startsWith("[ทดสอบ]")
  );
}

/** "posts/name.jpg" from an old public URL, or null when it is not a bucket file. */
export function coverPath(url) {
  if (!url) return null;
  const at = url.indexOf(BUCKET_MARKER);
  return at === -1 ? null : url.slice(at + BUCKET_MARKER.length);
}

const orNull = (text) => (text && text.trim() ? text : null);

/** The new table's row for an old one (the old title column was situation_title). */
export function mapRow(row, newCoverUrl) {
  return {
    id: row.id,
    category: row.category,
    character_type: row.character_type,
    situation_no: row.situation_no ?? null,
    title: row.situation_title,
    body_1: orNull(row.body_1),
    body_2: orNull(row.body_2),
    quote_author: orNull(row.quote_author),
    cover_image_url: newCoverUrl,
  };
}
```

- [ ] **Step 4: รันให้ผ่าน + ให้ `test:scripts` รันทุกไฟล์**

`package.json` เปลี่ยนสคริปต์เป็น `"test:scripts": "node --test scripts/*.test.mjs"` แล้วรัน `npm run test:scripts` Expected: ผ่านทั้งหมด (เทสต์เดิม 15 + ใหม่ 4)

- [ ] **Step 5: เขียนสคริปต์ย้ายจริง**

`scripts/migrate-contents.mjs`:

```js
// One-off: copy the 13 real posts and their cover pictures from the old project.
//   node scripts/migrate-contents.mjs            (dry run: prints what it would do)
//   node scripts/migrate-contents.mjs --apply    (uploads pictures, upserts rows)
// Needs .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// OLD_SUPABASE_URL, OLD_SUPABASE_PUBLISHABLE_KEY. Nothing secret is printed.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import { coverPath, mapRow, shouldMigrate } from "./lib/migrate-contents.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apply = process.argv.includes("--apply");

const need = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
};

const oldBase = need("OLD_SUPABASE_URL");
const oldKey = need("OLD_SUPABASE_PUBLISHABLE_KEY");
const target = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false },
});

const res = await fetch(`${oldBase}/rest/v1/contents?select=*&order=id`, {
  headers: { apikey: oldKey, Authorization: `Bearer ${oldKey}` },
});
if (!res.ok) throw new Error(`Cannot read the old contents: ${res.status}`);
const rows = (await res.json()).filter(shouldMigrate);
console.log(`${rows.length} posts to migrate`);

const mapped = [];
for (const row of rows) {
  const path = coverPath(row.cover_image_url);
  let newUrl = null;
  if (path) {
    if (apply) {
      const image = await fetch(row.cover_image_url);
      if (!image.ok) throw new Error(`Cannot download ${path}: ${image.status}`);
      const type = image.headers.get("content-type") ?? "image/jpeg";
      const { error } = await target.storage
        .from("content-images")
        .upload(path, await image.arrayBuffer(), { contentType: type, upsert: true });
      if (error) throw new Error(`Cannot upload ${path}: ${error.message}`);
    }
    newUrl = target.storage.from("content-images").getPublicUrl(path).data.publicUrl;
  }
  mapped.push(mapRow(row, newUrl));
  console.log(`${apply ? "copied" : "would copy"} #${row.id} ${row.category} ${path ?? "(no cover)"}`);
}

if (apply) {
  const { error } = await target.from("contents").upsert(mapped, { onConflict: "id" });
  if (error) throw new Error(`Cannot write the posts: ${error.message}`);
  console.log(`done: ${mapped.length} posts`);
}
```

- [ ] **Step 6: ลองแบบไม่เขียนจริง**

Run: `node scripts/migrate-contents.mjs` Expected: `13 posts to migrate` และ 13 บรรทัด `would copy #<id> ...` ไม่มี `testing`

- [ ] **Step 7: ย้ายจริง (ต้องมี `SUPABASE_SERVICE_ROLE_KEY` จาก Task 1)**

Run: `node scripts/migrate-contents.mjs --apply` Expected: `done: 13 posts`

จากนั้นรัน SQL ผ่าน MCP `execute_sql` เพื่อให้ลำดับ id ไม่ชนเมื่อเพิ่มโพสต์ใหม่:

```sql
select setval(pg_get_serial_sequence('public.contents', 'id'), (select max(id) from public.contents));
```

- [ ] **Step 8: ตรวจผลจริง**

MCP `execute_sql`:

```sql
select category, count(*) as n, count(cover_image_url) as with_cover,
       bool_and(cover_image_url like '%/storage/v1/object/public/content-images/posts/%') as all_in_new_bucket
from public.contents group by category order by category;
```

Expected: `quote` 7, `situation` 6, `with_cover` เท่ากับ `n`, `all_in_new_bucket` เป็น `true` ทั้งคู่ แล้วตรวจว่ารูปเปิดได้:

```bash
set -a; . ./.env.local; set +a
curl -s -o /dev/null -w "%{http_code}\n" "$NEXT_PUBLIC_SUPABASE_URL/storage/v1/object/public/content-images/posts/situation-01-intj.jpg"
```

Expected: `200` ลบ `OLD_SUPABASE_*` ออกจาก `.env.local` หลังตรวจเสร็จ

- [ ] **Step 9: Commit**

```bash
git add scripts package.json
git commit -m "Add the one-off script that moves the 13 real posts and their covers"
```

---

### Task 6: ชั้นข้อมูลเนื้อหา (ฟังก์ชันล้วน + การอ่านจากฐานข้อมูล)

**Files:**
- Create: `src/lib/posts.ts`, `src/lib/contents.ts`, `tests/posts.spec.ts`

**Interfaces:**
- Consumes: `createPublicClient()` (Task 4), `Database` types
- Produces: ชนิด `ContentRow`, `CategoryRow`, `PostLayout = "situation" | "quote"`; `parseContentId(raw: string): number | null`; `layoutOf(slug: string, categories: CategoryRow[]): PostLayout`; `getCategories(): Promise<CategoryRow[]>`, `getContents(): Promise<ContentRow[]>` (เรียง `id` มากไปน้อย), `getContent(id: number): Promise<ContentRow | null>` ทั้งหมดไม่ throw (คืน `[]`/`null` เมื่อไม่มี env หรือเกิดข้อผิดพลาด)

- [ ] **Step 1: เขียนเทสต์ฟังก์ชันล้วนก่อน**

`tests/posts.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { layoutOf, parseContentId, type CategoryRow } from "../src/lib/posts";

test("parseContentId accepts only whole positive 32-bit numbers", () => {
  expect(parseContentId("17")).toBe(17);
  expect(parseContentId("2147483647")).toBe(2147483647);
  for (const bad of ["", "0", "-1", "abc", "1.5", "01", "1e3", " 7", "7 ", "2147483648", "99999999999"]) {
    expect(parseContentId(bad), JSON.stringify(bad)).toBeNull();
  }
});

test("layoutOf falls back to the situation layout", () => {
  const categories: CategoryRow[] = [
    { slug: "quote", label: "คำคม", layout: "quote", sort_order: 20 },
    { slug: "situation", label: "สถานการณ์", layout: "situation", sort_order: 10 },
  ];
  expect(layoutOf("quote", categories)).toBe("quote");
  expect(layoutOf("situation", categories)).toBe("situation");
  expect(layoutOf("gone", categories)).toBe("situation");
  expect(layoutOf("quote", [])).toBe("situation");
});
```

- [ ] **Step 2: รันให้ล้ม**

Run: `npx playwright test tests/posts.spec.ts` Expected: FAIL (`Cannot find module '../src/lib/posts'`)

- [ ] **Step 3: เขียน `src/lib/posts.ts`**

```ts
import type { Database } from "@/lib/supabase/database.types";

export type ContentRow = Database["public"]["Tables"]["contents"]["Row"];
export type CategoryRow = Database["public"]["Tables"]["content_categories"]["Row"];
export type PostLayout = "situation" | "quote";

const MAX_ID = 2147483647; // Postgres integer

/** A post id from a URL, or null for anything that is not a whole number from 1 up. */
export function parseContentId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id <= MAX_ID ? id : null;
}

/** How a post is written and shown, from its category. Unknown categories read as situations. */
export function layoutOf(slug: string, categories: readonly CategoryRow[]): PostLayout {
  return categories.find((c) => c.slug === slug)?.layout === "quote" ? "quote" : "situation";
}
```

`tests/posts.spec.ts` ใช้ path `../src/lib/posts` (ซึ่ง import ชนิดจาก `@/lib/...` เฉพาะชนิด จึงไม่กระทบเทสต์รันไทม์)

- [ ] **Step 4: เขียน `src/lib/contents.ts`**

```ts
import { createPublicClient } from "@/lib/supabase/public";
import type { CategoryRow, ContentRow } from "@/lib/posts";

// Reads never throw: a missing configuration or a database error shows the
// calm empty state on the page instead of an error page.

export async function getCategories(): Promise<CategoryRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("content_categories")
    .select("*")
    .order("sort_order");
  return error || !data ? [] : data;
}

/** Every post, newest first. */
export async function getContents(): Promise<ContentRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .order("id", { ascending: false });
  return error || !data ? [] : data;
}

export async function getContent(id: number): Promise<ContentRow | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("contents").select("*").eq("id", id).maybeSingle();
  return error || !data ? null : data;
}
```

- [ ] **Step 5: รันให้ผ่าน + ตรวจ**

Run: `npx playwright test tests/posts.spec.ts` Expected: PASS 2 ข้อ แล้ว `npm run typecheck && npx prettier --check src tests`

- [ ] **Step 6: Commit**

```bash
git add src/lib/posts.ts src/lib/contents.ts tests/posts.spec.ts
git commit -m "Add the post types, id parsing and the read-only contents queries"
```

---

### Task 7: หน้า `/contents` (การ์ด + ตัวกรองหมวด + สถานะ)

**Files:**
- Create: `src/components/content-card.tsx`, `src/components/contents-browser.tsx`, `src/app/contents/page.tsx`, `src/app/contents/loading.tsx`
- Modify: `src/components/paper-ui.tsx` (เพิ่ม `chipButton`), `src/app/design/page.tsx` (ตัวอย่างการ์ด รวมแบบไม่มีรูป), `tests/foundation.spec.ts` (ทดสอบ 404 ใช้ `/shop` แทน `/contents`)
- Test: `tests/contents.spec.ts`

**Interfaces:**
- Consumes: `getContents`, `getCategories`, `layoutOf`, `ContentRow`, `CategoryRow`, `PostLayout` (Task 6); `getCharacter` (`@/lib/data`); `FriendFace` (`@/components/character-ui`); `houseVars` (`@/components/tiles`); `EmptyState`, `Bone`, `LoadingStatus` (`@/components/states`)
- Produces: `ContentCard({ post, layout, className? })`; `ContentsBrowser({ posts, categories })`; `chipButton` (class string); เส้นทาง `/contents`

- [ ] **Step 1: เขียนเทสต์ก่อน**

`tests/contents.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("contents: one h1, thirteen cards, each linking to its own page", async ({ page }) => {
  await page.goto("/contents");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cards = page.locator("main ul a[href^='/contents/']");
  await expect(cards).toHaveCount(13);
  for (const href of await cards.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/contents\/[1-9]\d*$/);
  }
});

test("contents: the category chips filter the list and say which one is on", async ({ page }) => {
  await page.goto("/contents");
  const cards = page.locator("main ul a[href^='/contents/']");
  const all = page.getByRole("button", { name: "ทั้งหมด" });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "คำคม" }).click();
  await expect(cards).toHaveCount(7);
  await expect(page.getByRole("button", { name: "คำคม" })).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "สถานการณ์" }).click();
  await expect(cards).toHaveCount(6);
  await all.click();
  await expect(cards).toHaveCount(13);
});

test("contents: cover pictures load, and the page never scrolls sideways at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/contents");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
  });
  await page.waitForTimeout(500);
  const broken = await page
    .locator("main ul img")
    .evaluateAll((imgs) => imgs.filter((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth === 0).length);
  expect(broken).toBe(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("design page: a post without a cover shows the character's face, not an empty frame", async ({ page }) => {
  await page.goto("/design");
  const card = page.getByTestId("content-card-nocover");
  await expect(card).toBeVisible();
  await expect(card.locator("img")).toHaveCount(1);
  expect(await card.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(card.getByText("INTJ")).toBeVisible();
});
```

- [ ] **Step 2: รันให้ล้ม**

Run: `npx playwright test tests/contents.spec.ts` Expected: FAIL (หน้า `/contents` ยัง 404 และ `/design` ไม่มี `content-card-nocover`)

- [ ] **Step 3: เพิ่ม `chipButton`** ใน `src/components/paper-ui.tsx` (ต่อท้ายไฟล์; ไฟล์นี้ไม่มี `"use client"`)

```ts
/** A filter chip. aria-pressed marks the one that is on. */
export const chipButton =
  "inline-flex min-h-11 items-center rounded-full bg-paper-soft px-4 text-body-sm font-semibold text-ink-soft hover:bg-cream aria-pressed:bg-sun aria-pressed:text-sun-ink";
```

- [ ] **Step 4: เขียน `ContentCard`** `src/components/content-card.tsx`

```tsx
import Image from "next/image";
import Link from "next/link";
import { FriendFace } from "@/components/character-ui";
import { houseVars } from "@/components/tiles";
import { getCharacter } from "@/lib/data";
import type { ContentRow, PostLayout } from "@/lib/posts";
import { cn } from "@/lib/utils";

/**
 * One post: a 4:5 picture (or the character's face while it has none), the
 * title or quote, and who it is about. Safe in server and client components.
 */
export function ContentCard({
  post,
  layout,
  className,
  ...rest
}: {
  post: ContentRow;
  layout: PostLayout;
  className?: string;
  "data-testid"?: string;
}) {
  const c = getCharacter(post.character_type);
  return (
    <Link
      href={`/contents/${post.id}`}
      style={c ? houseVars(c.house) : undefined}
      className={cn(
        "group flex min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-ink press-card [--depth:3px] md:p-2.5",
        className,
      )}
      {...rest}
    >
      <span className="relative block aspect-[4/5] overflow-hidden rounded-tile bg-paper-soft">
        {post.cover_image_url ? (
          <Image
            src={post.cover_image_url}
            alt=""
            fill
            sizes="(max-width: 767px) 45vw, 240px"
            className="object-cover"
          />
        ) : c ? (
          <span className="absolute inset-0 grid place-items-center">
            <FriendFace type={c.type} className="w-1/2" />
          </span>
        ) : null}
      </span>
      <span className="grid gap-1.5 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span
          lang={layout === "quote" ? "en" : undefined}
          className="line-clamp-3 text-body font-bold text-pretty"
        >
          {post.title}
        </span>
        <span className="flex items-center justify-between gap-2 text-caption text-ink-muted">
          <span lang="en" className="truncate">
            {post.quote_author ?? c?.name}
          </span>
          {c ? (
            <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 font-bold text-(--house-ink)">
              {c.type}
            </span>
          ) : null}
        </span>
      </span>
    </Link>
  );
}
```

- [ ] **Step 5: เขียน `ContentsBrowser`** `src/components/contents-browser.tsx`

```tsx
"use client";

import { useState } from "react";
import { ContentCard } from "@/components/content-card";
import { chipButton } from "@/components/paper-ui";
import { layoutOf, type CategoryRow, type ContentRow } from "@/lib/posts";

/** The list with its category chips. All posts arrive from the server; the chips only hide some. */
export function ContentsBrowser({
  posts,
  categories,
}: {
  posts: ContentRow[];
  categories: CategoryRow[];
}) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? posts : posts.filter((p) => p.category === active);
  // A chip for a category with no posts would lead to an empty page.
  const options = [
    { slug: "all", label: "ทั้งหมด" },
    ...categories.filter((c) => posts.some((p) => p.category === c.slug)),
  ];

  return (
    <>
      <div role="group" aria-label="กรองตามหมวด" className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.slug}
            type="button"
            aria-pressed={active === o.slug}
            onClick={() => setActive(o.slug)}
            className={chipButton}
          >
            {o.label}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {shown.map((post) => (
          <li key={post.id} className="min-w-0">
            <ContentCard post={post} layout={layoutOf(post.category, categories)} />
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        แสดง {shown.length} เรื่อง
      </p>
    </>
  );
}
```

- [ ] **Step 6: เขียนหน้า, loading** `src/app/contents/page.tsx`

```tsx
import { ContentsBrowser } from "@/components/contents-browser";
import { EmptyState } from "@/components/states";
import { getCategories, getContents } from "@/lib/contents";

export const metadata = { title: "Contents" };

// Posts change rarely: serve a static page and refresh it at most every 5 minutes.
export const revalidate = 300;

export default async function Page() {
  const [posts, categories] = await Promise.all([getContents(), getCategories()]);
  return (
    <div className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <header className="grid gap-2">
        <h1 className="text-[clamp(32px,4.2vw,44px)]">เรื่องเล็ก ๆ จากเพื่อน ๆ</h1>
        <p className="max-w-[48ch] text-body text-ink-soft">
          สถานการณ์และคำคมที่เพื่อนแต่ละตัวอยากเล่าให้ฟัง
        </p>
      </header>
      {posts.length === 0 ? (
        <EmptyState title="ยังไม่มีเรื่องเล็ก ๆ" headingLevel={2}>
          ไว้แวะมาใหม่อีกครั้งนะ เพื่อน ๆ กำลังเตรียมเรื่องมาเล่า
        </EmptyState>
      ) : (
        <ContentsBrowser posts={posts} categories={categories} />
      )}
    </div>
  );
}
```

`src/app/contents/loading.tsx`:

```tsx
import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <Bone className="h-10 w-2/3 max-w-[420px]" />
      <div className="flex gap-2">
        <Bone className="h-11 w-24 rounded-full" />
        <Bone className="h-11 w-24 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Bone key={i} className="aspect-[4/5] w-full rounded-card-sm" />
        ))}
      </div>
    </LoadingStatus>
  );
}
```

(ถ้า `EmptyState` ไม่รับ prop `children` เป็นข้อความตามนี้ ให้เปิด `src/components/states.tsx` และใช้ลายเซ็นจริงของมัน: `title`, `children`, `action`, `headingLevel`)

- [ ] **Step 7: เพิ่มตัวอย่างใน `/design`**

ใน `src/app/design/page.tsx` เพิ่มส่วนใหม่ก่อน `<Group title="Pills (text)">` โดยใช้ `ContentCard` สามใบ: สถานการณ์ที่มีรูป, คำคมที่มีรูป, และสถานการณ์ที่ **ไม่มีรูป** (ใส่ `data-testid="content-card-nocover"`):

```tsx
<Group title="Content card">
  <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
    <li>
      <ContentCard
        layout="situation"
        post={{ ...samplePost, id: 1, cover_image_url: "/characters/06_INFP.png", character_type: "INFP", title: "เมื่อ INFP เจอเรื่องเล็ก ๆ ที่น่ารัก" }}
      />
    </li>
    <li>
      <ContentCard
        layout="quote"
        post={{ ...samplePost, id: 2, category: "quote", cover_image_url: "/characters/01_INTJ.png", character_type: "INTJ", title: "Not all those who wander are lost.", quote_author: "J.R.R. Tolkien" }}
      />
    </li>
    <li>
      <ContentCard
        data-testid="content-card-nocover"
        layout="situation"
        post={{ ...samplePost, id: 3, cover_image_url: null, character_type: "INTJ", title: "ยังรอรูปปกอยู่" }}
      />
    </li>
  </ul>
</Group>
```

เพิ่มเหนือฟังก์ชัน `DesignPage`: `import { ContentCard } from "@/components/content-card"; import type { ContentRow } from "@/lib/posts";` และค่าคงที่

```tsx
const samplePost: ContentRow = {
  id: 0,
  category: "situation",
  character_type: "INFP",
  situation_no: null,
  title: "",
  body_1: null,
  body_2: null,
  quote_author: null,
  cover_image_url: null,
  created_at: "2026-01-01T00:00:00Z",
};
```

(ค่า `cover_image_url` ในตัวอย่างชี้ไปที่ไฟล์ในโฟลเดอร์ `public/` ซึ่งต่างจากหน้าเนื้อหาจริงที่ชี้ไป Storage `next/image` โหลดได้ทั้งสองแบบ)

- [ ] **Step 8: ปรับเทสต์ 404 ของเฟส 1**

`tests/foundation.spec.ts` ในเทสต์ "links to pages that do not exist yet..." เปลี่ยน `page.goto("/contents")` เป็น `page.goto("/shop")` (Contents มีหน้าจริงแล้ว Shop ยัง 404 จนถึงเฟส 4)

- [ ] **Step 9: รันให้ผ่าน**

Run: `npm run typecheck && npm run check:design && npx prettier --check src tests && npx playwright test tests/contents.spec.ts tests/foundation.spec.ts` Expected: ผ่านทั้งหมด

- [ ] **Step 10: ตรวจภาพจริง**

เปิด `http://localhost:3000/contents` ที่ 375px และ 1280px ตรวจ: การ์ด 2 คอลัมน์บนมือถือ/4 บนเดสก์ท็อป, ชิปเหลืองเมื่อเลือก, ไม่มีหน้าเลื่อนข้าง, โทเค็นสี/รัศมีตรงระบบ

- [ ] **Step 11: Commit**

```bash
git add src/components/content-card.tsx src/components/contents-browser.tsx src/components/paper-ui.tsx src/app/contents src/app/design/page.tsx tests/contents.spec.ts tests/foundation.spec.ts
git commit -m "Add the contents list with category chips and the content card"
```

---

### Task 8: หน้า `/contents/[id]`

**Files:**
- Create: `src/app/contents/[id]/page.tsx`, `src/app/contents/[id]/loading.tsx`
- Test: `tests/contents.spec.ts` (เพิ่ม)

**Interfaces:**
- Consumes: `parseContentId`, `layoutOf`, `getContent`, `getContents`, `getCategories`, `getCharacter`, `BackButton` (`@/components/paper-ui`), `FriendFace`, `characterHref` (`@/components/character-ui`)
- Produces: เส้นทาง `/contents/[id]`

- [ ] **Step 1: เขียนเทสต์ก่อน (เพิ่มต่อท้าย `tests/contents.spec.ts`)**

```ts
test("a post page shows its title, who it is about and a way back", async ({ page }) => {
  await page.goto("/contents");
  const first = page.locator("main ul a[href^='/contents/']").first();
  const href = (await first.getAttribute("href"))!;
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /กลับ/ })).toHaveAttribute("href", "/contents");
  await expect(page.locator("main a[href^='/characters/']")).toHaveCount(1);
});

test("a quote post shows the quote and its author; a situation shows its two lines", async ({ page }) => {
  await page.goto("/contents");
  await page.getByRole("button", { name: "คำคม" }).click();
  await page.locator("main ul a[href^='/contents/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("“");
  await page.goBack();
  await page.getByRole("button", { name: "สถานการณ์" }).click();
  await page.locator("main ul a[href^='/contents/']").first().click();
  await expect(page.locator("main article p")).not.toHaveCount(0);
});

for (const bad of ["abc", "0", "-1", "1.5", "99999999999", "2147483648", "999999"]) {
  test(`a post id that cannot exist answers 404: /contents/${bad}`, async ({ page }) => {
    const response = await page.goto(`/contents/${bad}`);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
  });
}
```

- [ ] **Step 2: รันให้ล้ม**

Run: `npx playwright test tests/contents.spec.ts -g "post"` Expected: FAIL (เส้นทาง `/contents/[id]` ยังไม่มี → 404 ทุกข้อ ข้อ 404 ทั้งหมดอาจผ่านโดยบังเอิญ แต่ข้อ "shows its title" ต้องล้ม)

- [ ] **Step 3: เขียนหน้า** `src/app/contents/[id]/page.tsx`

```tsx
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FriendFace, characterHref } from "@/components/character-ui";
import { BackButton } from "@/components/paper-ui";
import { getCategories, getContent, getContents } from "@/lib/contents";
import { getCharacter } from "@/lib/data";
import { layoutOf, parseContentId } from "@/lib/posts";

// New posts appear without a rebuild: unknown ids render on demand, then are cached.
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getContents()).map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const id = parseContentId((await params).id);
  const post = id ? await getContent(id) : null;
  return { title: post ? post.title.slice(0, 60) : "Contents" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = parseContentId((await params).id);
  if (id === null) notFound();
  const [post, categories] = await Promise.all([getContent(id), getCategories()]);
  if (!post) notFound();

  const quote = layoutOf(post.category, categories) === "quote";
  const c = getCharacter(post.character_type);

  return (
    <div className="wrap page-top pb-16">
      <BackButton href="/contents" label="กลับไปหน้าเรื่องเล็ก ๆ" />
      <article className="mx-auto mt-6 grid max-w-[920px] items-start gap-8 md:grid-cols-[minmax(0,380px)_1fr] md:gap-14">
        <div className="relative aspect-[4/5] overflow-hidden rounded-card-sm bg-paper-soft">
          {post.cover_image_url ? (
            <Image
              src={post.cover_image_url}
              alt=""
              fill
              preload
              sizes="(max-width: 767px) 92vw, 380px"
              className="object-cover"
            />
          ) : c ? (
            <span className="absolute inset-0 grid place-items-center">
              <FriendFace type={c.type} className="w-1/2" />
            </span>
          ) : null}
        </div>
        <div className="grid gap-4">
          {quote ? (
            <>
              <h1 lang="en" className="text-[clamp(28px,3.6vw,40px)] leading-[1.35] text-balance">
                “{post.title}”
              </h1>
              {post.quote_author ? (
                <p lang="en" className="text-lead text-ink-muted">
                  {post.quote_author}
                </p>
              ) : null}
            </>
          ) : (
            <>
              <h1 className="text-[clamp(28px,3.6vw,40px)] leading-[1.25] text-balance">
                {post.title}
              </h1>
              {post.body_1 ? (
                <p className="text-lead text-ink-soft text-pretty">{post.body_1}</p>
              ) : null}
              {post.body_2 ? (
                <p className="text-body text-ink-soft text-pretty">{post.body_2}</p>
              ) : null}
            </>
          )}
          {c ? (
            <Link
              href={characterHref(c)}
              className="mt-2 inline-flex min-h-11 items-center gap-3 justify-self-start rounded-full bg-cream py-1.5 pr-4 pl-1.5 text-body-sm font-semibold press-card [--depth:3px]"
            >
              <FriendFace type={c.type} className="w-9 rounded-full" />
              <span lang="en">{c.name}</span>
              <span className="text-ink-muted">{c.type}</span>
            </Link>
          ) : null}
        </div>
      </article>
    </div>
  );
}
```

`src/app/contents/[id]/loading.tsx`:

```tsx
import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap page-top pb-16">
      <div className="mx-auto mt-6 grid max-w-[920px] items-start gap-8 md:grid-cols-[minmax(0,380px)_1fr] md:gap-14">
        <Bone className="aspect-[4/5] w-full rounded-card-sm" />
        <div className="grid gap-4">
          <Bone className="h-10 w-4/5" />
          <Bone className="h-6 w-full" />
          <Bone className="h-6 w-2/3" />
        </div>
      </div>
    </LoadingStatus>
  );
}
```

- [ ] **Step 4: รันเทสต์**

Run: `npx playwright test tests/contents.spec.ts` Expected: ผ่านทั้งหมด **รวมข้อ 404 ทุกค่า**

ถ้าข้อ 404 ของ `/contents/999999` (id รูปแบบถูกแต่ไม่มีในฐานข้อมูล) ได้สถานะ **200** (root `loading.tsx` เริ่ม stream ก่อน `notFound()`) ให้แก้ตามลำดับนี้ แล้วรันซ้ำจนผ่าน:
1. อ่าน `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md` หัวข้อ Status codes แล้วลองเช็กการมีอยู่ของโพสต์ก่อน await อื่น ๆ (ย้าย `getContent` ขึ้นมาก่อน `getCategories`)
2. ถ้ายังได้ 200 ให้ตั้ง `export const dynamicParams = false;` (ข้อจำกัด: โพสต์ที่เพิ่มหลัง build จะ 404 จนกว่าจะ build ใหม่; ต้องแจ้งผู้ใช้เป็นข้อความและจดไว้ในแผนเฟส 6 ให้ Server Action ของแอดมินเรียก `revalidatePath` หรือสั่ง rebuild)

- [ ] **Step 5: ตรวจภาพจริง** ที่ 375px และ 1280px: หน้าโพสต์สถานการณ์, หน้าโพสต์คำคม, ภาพปกสัดส่วน 4:5 ไม่ยืด

- [ ] **Step 6: ตรวจ + Commit**

```bash
npm run typecheck && npm run check:design && npx prettier --check src tests
git add "src/app/contents/[id]" tests/contents.spec.ts
git commit -m "Add the post page with a real 404 for ids that cannot exist"
```

---

### Task 9: เส้นทางล็อกอิน (`/auth/google`, `/auth/callback`, `/auth/complete`)

**Files:**
- Create: `src/lib/auth/safe-next.ts`, `src/lib/auth/origin.ts`, `src/app/auth/google/route.ts`, `src/app/auth/callback/route.ts`, `src/app/auth/complete/page.tsx`
- Test: `tests/auth.spec.ts`

**Interfaces:**
- Consumes: `createClient()` จาก `@/lib/supabase/server` (Task 4)
- Produces: `safeNext(raw: string | null | undefined, fallback?: string): string`; `publicOrigin(request: Request): string`

- [ ] **Step 1: เขียนเทสต์ก่อน**

`tests/auth.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { safeNext } from "../src/lib/auth/safe-next";
import { loadSupabaseEnv } from "./helpers/env";

test("safeNext keeps same-site paths and replaces everything else", () => {
  expect(safeNext("/contents")).toBe("/contents");
  expect(safeNext("/contents?x=1#top")).toBe("/contents?x=1#top");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "evil", "", null, undefined]) {
    expect(safeNext(bad), String(bad)).toBe("/");
  }
  expect(safeNext("//evil.com", "/auth/complete")).toBe("/auth/complete");
});

const { url, key } = loadSupabaseEnv();

test.describe("with a configured project", () => {
  test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

  test("/auth/google sends the visitor to Google through Supabase and comes back to the same page", async ({ request }) => {
    const res = await request.get("/auth/google?next=/contents", { maxRedirects: 0 });
    expect([302, 303, 307]).toContain(res.status());
    const location = res.headers()["location"];
    expect(location).toMatch(/^https:\/\/[a-z0-9]+\.supabase\.co\/auth\/v1\/authorize\?/);
    expect(location).toContain("provider=google");
    expect(decodeURIComponent(location)).toContain("/auth/callback?next=/contents");
  });

  test("a hostile next is replaced before it reaches the sign-in link", async ({ request }) => {
    for (const evil of ["//evil.com", "https://evil.com", "/\\evil.com"]) {
      const res = await request.get(`/auth/google?next=${encodeURIComponent(evil)}`, { maxRedirects: 0 });
      const location = decodeURIComponent(res.headers()["location"]);
      expect(location).not.toContain("evil.com");
      expect(location).toContain("/auth/callback?next=/");
    }
  });

  test("/auth/callback without a code ends on the calm error page", async ({ request }) => {
    const res = await request.get("/auth/callback", { maxRedirects: 0 });
    expect([302, 303, 307]).toContain(res.status());
    expect(res.headers()["location"]).toContain("/auth/complete?status=error");
  });
});

test("the sign-in result page speaks Thai and offers a way on", async ({ page }) => {
  await page.goto("/auth/complete?status=error");
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบไม่สำเร็จ" })).toBeVisible();
  await expect(page.getByRole("link", { name: "ลองอีกครั้ง" })).toHaveAttribute("href", "/auth/google");
  await page.goto("/auth/complete?status=success");
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบแล้ว" })).toBeVisible();
  await expect(page.getByRole("link", { name: "กลับหน้าแรก" })).toHaveAttribute("href", "/");
  await page.goto("/auth/complete");
  await expect(page.getByRole("heading", { name: "เข้าสู่ระบบไม่สำเร็จ" })).toBeVisible();
});
```

- [ ] **Step 2: รันให้ล้ม**

Run: `npx playwright test tests/auth.spec.ts` Expected: FAIL (`Cannot find module '../src/lib/auth/safe-next'`)

- [ ] **Step 3: เขียนฟังก์ชันล้วน**

`src/lib/auth/safe-next.ts`:

```ts
/**
 * A same-site path for "go back to where you were", or the fallback. Anything
 * that could leave the site (other origins, protocol-relative, backslashes)
 * is refused, so the sign-in links cannot be turned into an open redirect.
 */
export function safeNext(raw: string | null | undefined, fallback = "/") {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return fallback;
  return raw;
}
```

`src/lib/auth/origin.ts`:

```ts
/** The public address of the site, also behind a proxy; 0.0.0.0 (dev) becomes localhost. */
export function publicOrigin(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const origin = host && !host.includes("0.0.0.0") ? `${proto}://${host}` : url.origin;
  return origin.replace("0.0.0.0", "localhost");
}
```

- [ ] **Step 4: เขียน route handlers**

`src/app/auth/google/route.ts`:

```ts
import { NextResponse } from "next/server";
import { publicOrigin } from "@/lib/auth/origin";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";

/** /auth/google?next=/contents: sign in with Google in this window, then return to `next`. */
export async function GET(request: Request) {
  const origin = publicOrigin(request);
  const next = safeNext(new URL(request.url).searchParams.get("next"));

  const supabase = await createClient();
  if (supabase) {
    const callback = new URL("/auth/callback", origin);
    callback.searchParams.set("next", next);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString(), skipBrowserRedirect: true },
    });
    if (!error && data.url) return NextResponse.redirect(data.url);
  }
  return NextResponse.redirect(new URL("/auth/complete?status=error", origin));
}
```

`src/app/auth/callback/route.ts`:

```ts
import { NextResponse } from "next/server";
import { publicOrigin } from "@/lib/auth/origin";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";

/** Google sends the visitor here with a one-time code; trade it for a session and go on. */
export async function GET(request: Request) {
  const origin = publicOrigin(request);
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const flowId = params.get("sb_flow_id");
  const next = safeNext(params.get("next"), "/auth/complete?status=success");

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(
        code,
        flowId ? { flowId } : undefined,
      );
      if (!error) return NextResponse.redirect(new URL(next, origin));
    }
  }
  return NextResponse.redirect(new URL("/auth/complete?status=error", origin));
}
```

(ถ้า TypeScript ไม่ยอมรับอาร์กิวเมนต์ที่สองของ `exchangeCodeForSession` ในเวอร์ชันที่ติดตั้ง ให้เรียกเหลือ `exchangeCodeForSession(code)` และลบ `flowId`; อ่านชนิดจริงใน `node_modules/@supabase/auth-js`)

- [ ] **Step 5: เขียนหน้าผลลัพธ์** `src/app/auth/complete/page.tsx`

```tsx
import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";

export const metadata = { title: "Sign in" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const ok = (await searchParams).status === "success";
  return ok ? (
    <EmptyState
      title="เข้าสู่ระบบแล้ว"
      action={
        <Link href="/" className={pillButton()}>
          กลับหน้าแรก
        </Link>
      }
    >
      ยินดีต้อนรับกลับมานะ
    </EmptyState>
  ) : (
    <EmptyState
      title="เข้าสู่ระบบไม่สำเร็จ"
      action={
        <Link href="/auth/google" className={pillButton()}>
          ลองอีกครั้ง
        </Link>
      }
    >
      บางอย่างสะดุดนิดหน่อย ลองใหม่อีกครั้งได้เลย
    </EmptyState>
  );
}
```

(ใช้ลายเซ็นจริงของ `EmptyState` ใน `src/components/states.tsx`; ตรวจว่า prop ชื่อ `action` และ `title` ตรงกับไฟล์)

- [ ] **Step 6: รันให้ผ่าน + ตรวจกรณีไม่มี env**

Run: `npx playwright test tests/auth.spec.ts` Expected: ผ่านทั้งหมด จากนั้นตรวจกรณีไม่มี env ด้วยมือ:

```bash
mv .env.local .env.local.bak
npm run build 2>&1 | grep -iE "compiled|error"      # ต้อง Compiled successfully
npx next start -p 3100 &                              # รอ 5 วินาที
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "http://localhost:3100/auth/google"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3100/contents
mv .env.local.bak .env.local
```

Expected: build ผ่าน, `/auth/google` ตอบ redirect ไป `/auth/complete?status=error`, `/contents` ตอบ `200` (แสดงสถานะว่าง) หยุดเซิร์ฟเวอร์ที่เปิดไว้แล้วรัน `npm run build` ใหม่เมื่อคืน `.env.local`

- [ ] **Step 7: ตรวจ + Commit**

```bash
npm run typecheck && npm run check:design && npx prettier --check src tests
git add src/lib/auth src/app/auth tests/auth.spec.ts
git commit -m "Add Google sign-in in the same window with a safe return address"
```

---

### Task 10: สถานะผู้ใช้บนเมนู (เข้าสู่ระบบ / ออกจากระบบ)

**Files:**
- Create: `src/lib/auth/display.ts`, `src/lib/auth/use-auth.ts`, `src/components/navigation/auth-control.tsx`
- Modify: `src/components/navigation/site-nav.tsx`, `tests/home.spec.ts`, `tests/auth.spec.ts`

**Interfaces:**
- Consumes: `createClient()` จาก `@/lib/supabase/client`; `pillButton` (`@/components/pill-button`); `usePathname`
- Produces: `displayName(user: { email?: string | null; user_metadata?: Record<string, unknown> }): string`; `avatarUrl(user): string | null`; `useAuth(): { user: User | null; loading: boolean; signOut: () => Promise<void> }`; `AuthControl()`

- [ ] **Step 1: เขียนเทสต์ก่อน (เพิ่มใน `tests/auth.spec.ts`)**

```ts
import { avatarUrl, displayName } from "../src/lib/auth/display";

test("displayName and avatarUrl cope with Google accounts that share little", () => {
  expect(displayName({ email: "a@x.com", user_metadata: { full_name: "Ada Lovelace" } })).toBe("Ada Lovelace");
  expect(displayName({ email: "a@x.com", user_metadata: { name: "Ada" } })).toBe("Ada");
  expect(displayName({ email: "ada.l@x.com", user_metadata: {} })).toBe("ada.l");
  expect(displayName({ email: null, user_metadata: {} })).toBe("เพื่อน");
  expect(displayName({})).toBe("เพื่อน");
  expect(displayName({ user_metadata: { full_name: "   " } })).toBe("เพื่อน");
  expect(avatarUrl({ user_metadata: { avatar_url: "https://x.test/a.png" } })).toBe("https://x.test/a.png");
  expect(avatarUrl({ user_metadata: { avatar_url: "javascript:alert(1)" } })).toBeNull();
  expect(avatarUrl({ user_metadata: {} })).toBeNull();
  expect(avatarUrl({})).toBeNull();
});

test("signed out: a sign-in link that brings the visitor back to this page, on phones and desktop", async ({ page }) => {
  await page.goto("/contents");
  const signIn = page.getByRole("link", { name: "เข้าสู่ระบบ" });
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute("href", "/auth/google?next=%2Fcontents");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/houses");
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบ" })).toBeVisible();
  await expect(page.getByRole("link", { name: "เข้าสู่ระบบ" })).toHaveAttribute("href", "/auth/google?next=%2Fhouses");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the sign-in link is a big enough target and has no sign-out button before sign-in", async ({ page }) => {
  await page.goto("/");
  const box = await page.getByRole("link", { name: "เข้าสู่ระบบ" }).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByRole("button", { name: "ออกจากระบบ" })).toHaveCount(0);
});
```

- [ ] **Step 2: รันให้ล้ม**

Run: `npx playwright test tests/auth.spec.ts` Expected: FAIL (`Cannot find module '../src/lib/auth/display'`)

- [ ] **Step 3: เขียนฟังก์ชันล้วน** `src/lib/auth/display.ts`

```ts
type UserLike = { email?: string | null; user_metadata?: Record<string, unknown> | null };

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);

/** The name to greet someone by: their Google name, else the start of their email, else "เพื่อน". */
export function displayName(user: UserLike) {
  const meta = user.user_metadata ?? {};
  return (
    text(meta.full_name) ?? text(meta.name) ?? text(user.email?.split("@")[0]) ?? "เพื่อน"
  );
}

/** The picture Google shared, only when it is a normal web address. */
export function avatarUrl(user: UserLike) {
  const url = text(user.user_metadata?.avatar_url);
  return url && /^https:\/\//.test(url) ? url : null;
}
```

- [ ] **Step 4: เขียน hook** `src/lib/auth/use-auth.ts`

```ts
"use client";

import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/** Who is signed in, read in the browser so public pages stay static. */
export function useAuth() {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!live) return;
      setUser(data.user ?? null);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  async function signOut() {
    await supabase?.auth.signOut();
    setUser(null);
  }

  return { user, loading, signOut };
}
```

- [ ] **Step 5: เขียน `AuthControl`** `src/components/navigation/auth-control.tsx`

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pillButton } from "@/components/pill-button";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";

/** "เข้าสู่ระบบ" when signed out; the person's picture and "ออกจากระบบ" when signed in. */
export function AuthControl() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();

  // Keep the space while the session is read, so the bar does not jump.
  if (loading) return <span aria-hidden="true" className="block h-12 w-28" />;

  if (!user) {
    const here = pathname.startsWith("/auth") ? "/" : pathname;
    return (
      <Link
        href={`/auth/google?next=${encodeURIComponent(here)}`}
        className={pillButton({ variant: "secondary", size: "sm" })}
      >
        เข้าสู่ระบบ
      </Link>
    );
  }

  const name = displayName(user);
  const picture = avatarUrl(user);
  return (
    <div className="flex items-center gap-2">
      <span
        title={name}
        className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-paper-soft text-body-sm font-semibold text-ink"
      >
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={picture} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
        )}
      </span>
      <button
        type="button"
        onClick={signOut}
        className="min-h-11 rounded-full px-3 text-body-sm font-medium text-ink-muted hover:bg-paper-soft hover:text-ink"
      >
        ออกจากระบบ
      </button>
    </div>
  );
}
```

- [ ] **Step 6: ใส่ในเมนู** `src/components/navigation/site-nav.tsx`

เพิ่ม `import { AuthControl } from "./auth-control";` แล้ว:
- ใน `Navbar`: ต่อจาก `</nav>` (ภายใน `<header>`) เพิ่ม `<AuthControl />`
- ใน `MobileTopBar`: เปลี่ยนคอนเทนเนอร์เป็น `relative` แล้วต่อจากลิงก์โลโก้เพิ่ม `<div className="absolute right-4"><AuthControl /></div>` (`className` ของ div หลักเป็น `relative flex h-14 items-center justify-center md:hidden`)

- [ ] **Step 7: ปรับเทสต์หน้าแรกให้ตรงความจริงใหม่**

ใน `tests/home.spec.ts`: เปลี่ยน regex กรอง 404 ในเทสต์ "the chibis really swap" จาก `/\/(contents|shop)(\?|$)/` เป็น `/\/shop(\?|$)/` และแก้คอมเมนต์เหนือมันให้ระบุแค่ `/shop`; ในเทสต์ "home: the page content links to no page that does not exist yet..." เปลี่ยน `expect(href...).not.toMatch(/^\/(contents|shop)/)` เป็น `not.toMatch(/^\/shop/)`

- [ ] **Step 8: รันให้ผ่าน**

Run: `npm run typecheck && npm run check:design && npx prettier --check src tests && npx playwright test tests/auth.spec.ts tests/home.spec.ts tests/routes.spec.ts tests/foundation.spec.ts` Expected: ผ่านทั้งหมด

- [ ] **Step 9: ตรวจภาพจริง** ที่ 375px และ 1280px: ปุ่ม "เข้าสู่ระบบ" ไม่ชนโลโก้บนมือถือ ไม่ดันเมนูบนเดสก์ท็อปจนขึ้นบรรทัดใหม่ ที่ 768px (ขอบเขต `md`) และ 861px ด้วย

- [ ] **Step 10: Commit**

```bash
git add src/lib/auth src/components/navigation tests
git commit -m "Show sign-in and sign-out in the menu, with safe names and pictures"
```

---

### Task 11: ตรวจรับเฟส 3 (ทำงานจริงด้วย Google, advisors, เอกสาร)

**Files:**
- Modify: `README.md`, `DESIGN.md`, `CLAUDE.md`, `docs/superpowers/specs/2026-10-12-pawsons-rebuild-design.md` (สถานะ)

- [ ] **Step 1: ตรวจรับด้วยมือ (ผู้ใช้ทำ ผมดูผลจากฐานข้อมูล)**

ให้ผู้ใช้เปิด `http://localhost:3000/contents` แล้วกด "เข้าสู่ระบบ" ล็อกอินด้วยบัญชี Google จริง ตรวจว่า: กลับมาที่ `/contents` เอง, เห็นรูปและ "ออกจากระบบ", รีโหลดแล้วยังล็อกอินอยู่ จากนั้นรัน MCP `execute_sql`:

```sql
select id, display_name, role, (avatar_url is not null) as has_avatar from public.profiles;
```

Expected: 1 แถว `role = 'user'` มีชื่อและรูป จากนั้นให้ผู้ใช้กด "ออกจากระบบ" แล้วเห็นปุ่ม "เข้าสู่ระบบ" กลับมา

เพื่อทดสอบว่าสมาชิกเปลี่ยน role ตัวเองไม่ได้กับบัญชีจริง ให้ผู้ใช้ล็อกอินแล้วเปิด DevTools console รัน (แทนค่า URL และ key จาก `.env.local`) แล้วแจ้งผล:

```js
const { createBrowserClient } = await import("https://esm.sh/@supabase/ssr");
const sb = createBrowserClient("<URL>", "<PUBLISHABLE_KEY>");
(await sb.from("profiles").update({ role: "admin" }).eq("id", (await sb.auth.getUser()).data.user.id))
```

Expected: ได้ `error` รหัส `42501` (permission denied) และ `select role from public.profiles` ยังเป็น `user`

ตั้งผู้ใช้เป็นแอดมินในภายหลัง (เฟส 6) ผ่าน SQL โดยตรงเท่านั้น: `update public.profiles set role = 'admin' where id = '<uuid>';` (ผ่าน service role/MCP ซึ่ง `auth.uid()` เป็น null จึงผ่าน trigger) **ห้ามฮาร์ดโค้ดอีเมลแอดมินในโค้ด** (เว็บเดิมทำไว้ ไม่ย้ายมา)

- [ ] **Step 2: advisors รอบสุดท้าย**

MCP `get_advisors` ชนิด `security` และ `performance` Expected: ไม่มี ERROR/WARN ที่เกี่ยวกับตารางหรือฟังก์ชันของเฟสนี้ รายการระดับ INFO ที่ไม่เกี่ยว (เช่นตารางที่ยังไม่มี policy เขียน) ให้จดเหตุผลลงบันทึกท้ายแผนนี้

- [ ] **Step 3: เอกสาร**

- `README.md`: เพิ่ม `/contents`, `/contents/[id]`, `/auth/google`, `/auth/callback`, `/auth/complete` ในรายการเส้นทาง; ลบประโยคที่บอกว่า `/contents` มาทีหลัง (เหลือ `/shop`); เพิ่มหัวข้อ "ตั้งค่า" ที่บอกให้ copy `.env.local.example` เป็น `.env.local` และวิธีเปิด Google ล็อกอินโดยสรุป
- `DESIGN.md` ส่วน Pages: เพิ่มบรรทัด Contents (ลิสต์ 2/4 คอลัมน์ + ชิปกรอง `chipButton`, การ์ด `ContentCard` อัตราส่วน 4:5, ไม่มีรูปแสดงหน้าตัวละคร) และตัวควบคุมล็อกอินในเมนู
- `CLAUDE.md`: เพิ่มหัวข้อสั้น "Supabase" ว่า (1) clients อยู่ `src/lib/supabase/` และอ่านสาธารณะใช้ `createPublicClient` เพื่อให้หน้า static (2) migration เก็บ `supabase/migrations/` ชื่อตรงเวอร์ชัน MCP พร้อมเทสต์ SQL ใน `supabase/tests/` (3) `npm test` ต้องมี `.env.local` (เทสต์ที่ต้องใช้ฐานข้อมูลจะ skip เองเมื่อไม่มี)
- สเปก: เปลี่ยนสถานะเป็น "เฟส 1-3 เสร็จ"

- [ ] **Step 4: ตรวจทั้งชุด**

```bash
npm run typecheck
npm run check:design
npm run test:scripts
npx prettier --check src tests scripts playwright.config.ts
npm run build
npm test
```

Expected: ผ่านทั้งหมด (ถ้าเบราว์เซอร์ตรวจพบ dev server อื่นค้างที่พอร์ต 3100 ให้หยุดก่อน)

- [ ] **Step 5: เก็บกวาด + Commit**

ตรวจ `git status` ไม่มี `.env.local`, ไม่มีไฟล์ชั่วคราว (`test-results/`, ภาพถ่าย) ตรวจ `.env.local` ไม่มี `OLD_SUPABASE_*` ค้าง แล้ว:

```bash
git add README.md DESIGN.md CLAUDE.md docs
git commit -m "Finish phase 3: accounts and contents, docs brought up to date"
```

---

## Self-Review (ผู้เขียนแผนตรวจเอง)

**Spec coverage (เฟส 3):** สร้างโปรเจกต์ Supabase หลังผู้ใช้ยืนยัน (Task 1); migration `profiles`/`contents`/`content_categories` พร้อม RLS และ trigger (Task 2-3); ล็อกอิน (Task 9-10); `/contents`, `/contents/[id]` (Task 7-8); "สมัครแล้วมีโปรไฟล์, อ่านเนื้อหาได้, advisors สะอาด" (Task 2, 3, 11); ผู้ใช้ตั้งค่าผู้ให้บริการล็อกอิน (Task 1); ย้ายเนื้อหาเดิมตามที่เลือก (Task 5); กฎ RLS ในสเปก ครบ ยกเว้น `admin_*` ฟังก์ชัน (เฟส 6) และ `protect_profile_role` (มีใน Task 2)

**Placeholder scan:** ไม่มี TBD/TODO; ทุกขั้นที่เป็นโค้ดมีโค้ดจริง จุดที่ต้องดูไฟล์จริงของโปรเจกต์ (ลายเซ็น `EmptyState`, ชนิดของ `exchangeCodeForSession`) ระบุไฟล์ที่ต้องเปิดและการแก้ที่ชัดเจน

**Type consistency:** `ContentRow`/`CategoryRow` (Task 6) ใช้ใน Task 7-8 และ `/design`; `getContents/getContent/getCategories` ชื่อตรงกันทุก task; `createPublicClient` (Task 4) ใช้ใน Task 6; `safeNext`/`publicOrigin` (Task 9) ใช้ใน route ทั้งสอง; `displayName`/`avatarUrl`/`useAuth`/`AuthControl` (Task 10) ตรงกัน; ฟิลด์ตาราง `title` (ไม่ใช่ `situation_title`) ใช้ตรงกันใน migration, สคริปต์ย้าย, การ์ด และหน้ารายละเอียด

**Review Focus:** ข้อ 1 (id ผิดรูป) → Task 8 เทสต์ 7 ค่า; ข้อ 2 (ไม่มีรูปปก) → Task 7 เทสต์บน `/design`; ข้อ 3 (ไม่มี env) → Task 9 ขั้น 6 + `getContents` ไม่ throw; ข้อ 4 (`next` อันตราย) → Task 9 เทสต์ `safeNext` + route; ข้อ 5 (Google ไม่มีชื่อ/รูป) → Task 10 เทสต์ `displayName`/`avatarUrl`; ข้อ 6 (สิทธิ์) → Task 2, 3, 4 และขั้นตรวจรับ Task 11

**ความเสี่ยงที่ต้องรู้ก่อนเริ่ม:** (1) การสร้างโปรเจกต์ Supabase ใหม่อาจมีค่าใช้จ่าย (Task 1 ขั้น 1 หยุดรออนุมัติ) (2) HTTP 404 ของ `/contents/<id ที่ไม่มี>` ขึ้นกับพฤติกรรม streaming ของ Next 16 มีแผนสำรอง 2 ขั้นใน Task 8 ขั้น 4 (3) การทดสอบการล็อกอินด้วย Google อัตโนมัติทำไม่ได้ จึงมีขั้นตรวจรับด้วยมือใน Task 11 และเทสต์อัตโนมัติครอบคลุมเฉพาะ redirect, `next` ที่ปลอดภัย และหน้าผลลัพธ์ (4) รูปปกอ้างตรงจาก Storage ของโปรเจกต์ใหม่ ต้องรันสคริปต์ย้ายก่อนเทสต์ `/contents` ทั้งชุดจึงจะผ่าน
