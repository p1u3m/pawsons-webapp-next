# Phase 6 Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/admin` area where a small admin team runs the overview, orders, products, contents, members and discount codes.

**Architecture:** The database decides who may do what: admin RLS policies with column grants for plain edits, `admin_*` security-definer functions (each checks `private.is_admin()`) for orders, members and the overview. Next.js pages under `src/app/admin/` are dynamic server components guarded by `src/proxy.ts` and again by `requireAdmin()`; forms are Server Actions that call `requireAdmin()` first and end with `revalidatePath`. Pictures are uploaded from the browser straight to Storage, then the path goes into the action.

**Tech Stack:** Next.js 16, React 19, Supabase (`@supabase/ssr`), Tailwind v4, `@phosphor-icons/react`, Playwright, Stripe (only for cancelling a pending order).

**Spec:** `docs/superpowers/specs/2026-10-27-phase6-admin-design.md`

## Global Constraints

- Copy is Thai; no em dashes in code or copy.
- Admin font is LINE Seed (`font-line` / `--font-line`); the site nav, bottom nav and footer do not render under `/admin`.
- UI files under 500 lines; shared admin pieces live in `src/components/admin/`.
- Never import `src/lib/supabase/service.ts` or read `SUPABASE_SERVICE_ROLE_KEY` in app code (tests may).
- Every Server Action: `requireAdmin()` first, `revalidatePath` last.
- Migration files are named with the version `list_migrations` reports; SQL tests end in `TEST_OK`; run security and performance advisors after.
- No Coin, no live switch, no product delete, no category editing.

## Review Focus

1. A member calling `admin_*` or writing admin tables through the API gets `forbidden` / no rows: pinned in `supabase/tests/admin.sql` (Task 1).
2. An admin demoting themselves would lock everyone out: `admin_set_role` refuses own id (Task 1 SQL test, Task 6 UI hides the control for self).
3. Cancelling a pending order that Stripe already paid must not cancel it: the action reads the session first and returns `already_paid` (Task 3).
4. Saving a product with a price or stock outside the table checks shows a Thai error, not a crash: action maps Postgres `23514` to "ค่าไม่ถูกต้อง" (Task 4 test types price 5 baht).
5. A discount code that has been used cannot be deleted (policy `used_count = 0`); the UI shows only "ปิดใช้" for it (Task 7).

---

### Task 1: Database: admin policies, functions, storage

**Files:**
- Create: `supabase/migrations/<version>_admin.sql`, `supabase/tests/admin.sql`
- Modify: `src/lib/supabase/database.types.ts` (regenerate)

**Interfaces (Produces):**
- `admin_overview() returns jsonb` keys: `to_ship`, `pending`, `revenue_30d_satang`, `paid_30d`, `members`, `members_30d`, `low_stock`, `sold_out`, `posts_no_picture`.
- `admin_members(p_search text default null, p_limit int default 30, p_offset int default 0) returns table(id uuid, display_name text, avatar_url text, email text, role text, created_at timestamptz, orders_paid bigint, total_count bigint)` newest first; search matches name or email (ilike).
- `admin_set_role(p_user uuid, p_role text) returns void`; errors `forbidden`, `own_role`, `not_found`.
- `admin_ship_order(p_order_id uuid, p_carrier text, p_tracking text) returns void`; only `paid`; sets `fulfillment_status='shipped'`, `carrier`, `tracking_number`, `shipped_at=now()`, event `shipped` actor `admin`; errors `forbidden`, `not_paid`, `tracking_required`.
- `admin_cancel_order(p_order_id uuid) returns boolean` via `private.cancel_order(id, 'admin')`.
- Policies (all `to authenticated` using `(select private.is_admin())`): select on `shop_orders`, `shop_order_items`, `shop_order_events`, `shop_products` (all rows), `shop_product_images`, `discount_codes`; insert/update on `shop_products` (grant update on every column except `slug`, `created_at`, `updated_at`); insert/update/delete on `shop_product_images` and `contents`; insert/update/delete on `discount_codes` (grant insert `(code,kind,value,max_uses,expires_at,active)`, update `(active,max_uses,expires_at)`, delete policy also requires `used_count = 0`).
- `private.protect_profile_role` allows the change when `auth.uid()` is null or `private.is_admin()`.
- Storage policies on `storage.objects` for buckets `content-images` and `shop-product-images`: insert/update/delete for admins.

- [ ] Write `supabase/tests/admin.sql` (pattern of `supabase/tests/profiles.sql`): make admin A, member M, a paid order and a pending order; as M: `admin_overview` raises `forbidden`, `select count(*) from discount_codes` = 0, insert into `contents` fails with 42501, `admin_set_role(M,'admin')` raises; as A: overview `to_ship` = 1, `admin_set_role(A,'user')` raises `own_role`, `admin_set_role(M,'admin')` works, `admin_ship_order(pending)` raises `not_paid`, `admin_ship_order(paid,'Kerry','TH123')` sets shipped, `update discount_codes set used_count=0` fails 42501, `admin_cancel_order(pending)` returns true and stock comes back. Ends `raise exception 'TEST_OK'`.
- [ ] Run it with `execute_sql`: expected an error that is not `TEST_OK` (functions missing).
- [ ] Apply the migration with `apply_migration` name `admin`; save the SQL under the version `list_migrations` reports.
- [ ] Run the test again: expected `TEST_OK`. Run the other SQL tests in `supabase/tests/`: all `TEST_OK`.
- [ ] Advisors (security, performance): no new ERROR/WARN.
- [ ] Regenerate types into `database.types.ts`; `npm run typecheck` passes.
- [ ] Commit `Admin: database policies and functions`.

### Task 2: Access, shell, overview

**Files:**
- Create: `src/lib/admin/auth.ts`, `src/components/admin/admin-shell.tsx`, `src/components/admin/admin-ui.tsx`, `src/components/navigation/hide-on-admin.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/app/admin/loading.tsx`, `src/app/admin/error.tsx`, `tests/helpers/test-admin.ts`, `tests/admin-access.spec.ts`
- Modify: `src/proxy.ts`, `src/app/layout.tsx`, `src/components/navigation/site-nav.tsx`

**Interfaces (Produces):**
- `requireAdmin(): Promise<{ supabase: SupabaseClient<Database>; user: User }>` calls `notFound()` for anyone else; `getAdmin()` returns the same or `null`.
- `admin-ui.tsx` (no `"use client"`): `AdminHeader({title, description?, action?})`, class constants `adminInput`, `adminLabel`, `adminButton(variant: "primary"|"secondary"|"danger")`, `adminCard`, `adminTable`, `StatusBadge({tone, children})`, `Notice({tone, children})`, `formatSatang`, `formatDate`.
- `createTestAdmin(): Promise<TestUser>` = `createTestUser()` then service-role update `role='admin'`.
- Proxy: matcher adds `/admin/:path*`; signed out → redirect `/auth/google?next=<path>`; signed in non-admin → redirect `/`.

- [ ] Tests in `tests/admin-access.spec.ts`: signed out `/admin` lands on a URL containing `/auth/google` or Google; member → URL is `/`; admin sees heading "ภาพรวม", nav links ภาพรวม/ออเดอร์/สินค้า/โพสต์/สมาชิก/โค้ดส่วนลด, no `nav[aria-label="Main Navigation"]`, body font family contains "LINE Seed", no horizontal scroll at 375px.
- [ ] Run: fail.
- [ ] Implement. Overview shows the `admin_overview` numbers as stat tiles linking to the filtered lists and the 5 oldest paid unshipped orders.
- [ ] Run: pass. `npm run typecheck`.
- [ ] Commit `Admin: access, shell and overview`.

### Task 3: Orders

**Files:** Create `src/app/admin/orders/page.tsx`, `src/app/admin/orders/[id]/page.tsx`, `src/app/admin/orders/actions.ts`, `src/components/admin/order-ship-form.tsx`; modify `src/lib/shop/orders.ts` (event `shipped` → "จัดส่งแล้ว"); test `tests/admin-orders.spec.ts`.

**Interfaces:** `shipOrder(id: string, prev: FormState, form: FormData): Promise<FormState>`, `cancelOrderAsAdmin(id: string): Promise<{ok: true} | {ok: false; reason: "already_paid"|"not_found"|"error"}>`; `FormState = { ok?: boolean; error?: string }` exported from `src/lib/admin/form.ts`. List filter `?status=to_ship|pending|paid|canceled|all` (default `to_ship`), `?page=`, 20 per page.

- [ ] Test: seed a paid order for a member; admin opens `/admin/orders`, sees its short id, opens it, fills ขนส่ง "Kerry" and เลขพัสดุ "TH123", presses "บันทึกการจัดส่ง", sees "จัดส่งแล้ว"; DB row has `tracking_number = 'TH123'`; the member's `/shop/orders/<id>` shows "TH123". A pending order shows "ยกเลิกออเดอร์" and after it the status "ยกเลิกแล้ว".
- [ ] Run: fail. Implement (cancel follows `src/app/shop/orders/actions.ts`: expire the Stripe session, refuse when complete, call `admin_cancel_order`, `releaseOrderCoupon`). Run: pass.
- [ ] Commit `Admin: orders`.

### Task 4: Products

**Files:** Create `src/app/admin/products/page.tsx`, `new/page.tsx`, `[slug]/page.tsx`, `actions.ts`, `src/components/admin/product-form.tsx`, `src/components/admin/image-upload.tsx` (client), `src/lib/admin/product-input.ts`; test `tests/admin-products.spec.ts`, `tests/admin-lib.spec.ts`.

**Interfaces:** `parseProductInput(form: FormData): { ok: true; value: ProductInput } | { ok: false; error: string }` (price in baht → satang, 10 to 100000 baht; stock 0 to 99999 integer; slug `^[a-z0-9][a-z0-9-]{0,59}$`); `saveProduct(slug: string | null, prev: FormState, form: FormData)`; `setProductImages(slug, paths: string[])` writes rows 1..5; `ImageUpload({bucket, folder, name, defaultPath, publicUrl})` uploads with the browser client to `<folder>/<Date.now()>.<ext>` and puts the path in a hidden input.

- [ ] Unit tests in `admin-lib.spec.ts` for `parseProductInput` (price "59" → 5900, "5" → error, bad slug → error).
- [ ] E2E: admin creates product `e2e-<id>` (price 99, stock 3, ปิดการขาย off), it appears on `/admin/products`; edits stock to 7 and saves "บันทึกแล้ว"; `/shop/<slug>` shows the title; price 5 shows an error. Cleanup with the service client.
- [ ] Run: fail. Implement; revalidate `/shop`, `/shop/<slug>`, `/admin/products`. Run: pass.
- [ ] Commit `Admin: products`.

### Task 5: Contents

**Files:** Create `src/app/admin/contents/page.tsx`, `new/page.tsx`, `[id]/page.tsx`, `actions.ts`, `src/components/admin/post-form.tsx`, `src/lib/admin/post-input.ts`; test `tests/admin-contents.spec.ts`.

**Interfaces:** `parsePostInput(form)` (category from categories, `character_type` one of the 16, language `th|en`, title required); `savePost(id: number | null, prev, form)`; `deletePost(id: number)`; cover uses `ImageUpload` with bucket `content-images`, folder `posts`, and stores the public URL. List: search title, filter category, 30 per page, newest first.

- [ ] E2E: admin creates "[e2e] โพสต์ทดสอบ", it opens on `/contents/<id>`; edits title; deletes it, `/admin/contents` no longer lists it.
- [ ] Run: fail. Implement; revalidate `/contents`, `/contents/<id>`, `/characters/<type>`. Run: pass.
- [ ] Commit `Admin: contents`.

### Task 6: Members

**Files:** Create `src/app/admin/members/page.tsx`, `actions.ts`, `src/components/admin/role-select.tsx`; test `tests/admin-members.spec.ts`.

**Interfaces:** `setRole(userId: string, role: "user"|"admin"): Promise<FormState>`. Page uses `admin_members` with `?q=` and `?page=`; the admin's own row shows "คุณ" instead of a control.

- [ ] E2E: admin searches the member's email, sets role to admin, DB role is `admin`; own row has no role control.
- [ ] Run: fail. Implement. Run: pass. Commit `Admin: members`.

### Task 7: Discount codes

**Files:** Create `src/app/admin/discounts/page.tsx`, `actions.ts`, `src/components/admin/discount-form.tsx`, `src/lib/admin/discount-input.ts`; test `tests/admin-discounts.spec.ts`.

**Interfaces:** `parseDiscountInput(form)` (code upper-cased `^[A-Z0-9_-]{3,32}$`, percent 1..100, amount in baht → satang ≥ 1 baht, optional max uses ≥ 1, optional expiry date → end of that day Asia/Bangkok); `createDiscount(prev, form)`, `toggleDiscount(id, active)`, `deleteDiscount(id)` (only when unused).

- [ ] Unit tests for `parseDiscountInput` in `admin-lib.spec.ts`. E2E: create `E2E<id>` 10%, listed "เปิดใช้"; toggle to "ปิดใช้"; delete it. Duplicate code shows "มีโค้ดนี้แล้ว".
- [ ] Run: fail. Implement. Run: pass. Commit `Admin: discount codes`.

### Task 8: Finish

- [ ] Update `README.md` routes, `DESIGN.md` admin note, `CLAUDE.md` (admin rules), main spec status line (เฟส 1-4 และ 6 เสร็จ, เฟส 5 ข้าม), this spec status.
- [ ] Run all checks from `CLAUDE.md`; fix failures.
- [ ] Set the owner's account (profile whose auth email is the user's) to `admin` if it exists.
- [ ] Commit `docs: phase 6 admin`.
