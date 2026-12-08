@AGENTS.md

# Pawsons (rebuild): project conventions

Read `docs/superpowers/specs/` for the design of this rebuild.

## Next.js 16

- Read `node_modules/next/dist/docs/` before using an API you are unsure of; this version differs from older training data.
- `params` / `searchParams` are Promises: `await` them.
- Mutations are Server Actions that check the user (or `isAdmin()`) first and finish with `revalidatePath`.
- Routes with a fixed set of `generateStaticParams` set `dynamicParams = false`: the root `loading.tsx` streams, so `notFound()` alone would answer HTTP 200. `/contents/[id]` keeps `dynamicParams` on so new posts need no rebuild; a production server still answers 404 for unknown ids (the dev server streams 200), so its tests check the status only with `PW_PROD=1` against `next start -p 3100`.

## Styling

The visual design (colors, type, shapes, components, motion) is being reworked and has no fixed rules yet. Only these code rules hold:

- Tailwind v4 is the styling system. `src/app/globals.css` is the one CSS file. `cn()` resolves class overrides.
- Class-string constants that server components import must not live in a `"use client"` file.
- shadcn primitives live in `src/components/ui/`; add them with the shadcn CLI.
- Copy shown to users is Thai. No em dashes in code or copy.

## Supabase

- Clients live in `src/lib/supabase/`. Public reads use `createPublicClient()` (no cookies) so those pages stay static; `server.ts` (cookies) is for route handlers and actions; `client.ts` is the browser client.
- Storage pictures reach visitors only through `next/image` (never a plain `img` on a Storage URL), and the optimizer keeps them 31 days (`minimumCacheTTL`): this keeps Supabase cached egress low. A changed picture needs a new file name; overwriting a path (the seed scripts' `upsert`) can show the old picture for up to 31 days.
- Migrations live in `supabase/migrations/`, named with the exact version MCP `list_migrations` reports, with SQL tests in `supabase/tests/` (run with MCP `execute_sql`; passing ends in `TEST_OK`). Run the security and performance advisors after each one. Then regenerate `src/lib/supabase/database.types.ts` with MCP `generate_typescript_types` and run prettier on it; never edit that file by hand.
- `SUPABASE_SERVICE_ROLE_KEY` is for `scripts/` and for `src/lib/supabase/service.ts`, which only the Stripe webhook route may import (`tests/service-client-use.spec.ts` enforces it). Never import it anywhere else.
- `npm test` needs `.env.local`; the tests that use the database skip themselves without it.

## Shop and Stripe

- Money is whole satang and is decided in the database only (`shop_quote`, `shop_place_order`, `private.discount_amount`). The browser sends slugs and quantities; Stripe is asked for exactly the order's total (`assertOrderAddsUp`, a one-off `amount_off` coupon for a discount).
- Reach Stripe only through `getStripeClient()` (`src/lib/stripe/server.ts`): it refuses a key that does not match `STRIPE_MODE` (`sandbox` = `sk_test_`, `live` = `sk_live_`). Never print or commit keys; check variable names and key prefixes only.
- Orders change state only through the database functions: members through `shop_place_order`, `shop_cancel_my_order`, `shop_attach_session`; the webhook through `shop_mark_paid` and `shop_expire_order`; admins through `admin_ship_order`, `admin_cancel_order` and `admin_refund_order`. A refund is full only: Stripe first (`refundInStripe` in `src/lib/shop/refunds.ts`, one idempotency key per order, an existing full refund is reused), then `admin_refund_order` records paid to refunded once for exactly `total_satang`, with the stock back when asked. Cancelling gives stock and the code use back exactly once.
- The Stripe account is shared with the old shop: the webhook acts only on sessions whose metadata has `app = pawsons-next`.
- `/shop/[slug]` answers a real 404 for slugs that cannot be sold (check with `PW_PROD=1` against `next start -p 3100`; the dev server streams 200). The per-visitor order pages show the not-found page with `noindex` but answer 200 (streaming).
- `stripe@23` has no `payment_method_types` on Checkout sessions: use `allowed_payment_method_types`.
- Extra product pictures are rows in `shop_product_images` (positions 1 to 5), written by the admin product form or `scripts/add-shop-product-image.mjs`. Sample listings carry the markers `sample-` (slug) and `[ตัวอย่าง]` (post title): run `node scripts/seed-sample-listings.mjs --remove --apply` before `npm test` counts real data (only the tests that count real products and posts skip themselves while samples are on).

## Admin

- `/admin/*` is locked three times: `src/proxy.ts` (visitors to sign in, members home), `requireAdmin()` in the layout and pages (`src/lib/admin/auth.ts`), and the database. Server Actions call `getAdmin()` first and return `NO_ACCESS` when it is null.
- The database decides: admin RLS policies with column grants for plain edits (`contents`, `shop_products` except changing `slug`, `shop_product_images`, `discount_codes` except `used_count`), and `admin_*` functions that start with `private.require_admin()` for overview, members, roles, shipping and cancelling. No service role key in admin code.
- Admins never change their own role (`admin_set_role` refuses). A product can be switched off (a pause) or deleted after a confirm: order lines keep their own slug, title and price, extra picture rows cascade, and the action removes the files. Any discount code can be deleted (a used one after a confirm): `shop_orders.discount_code_id` is `on delete set null`, and the order keeps `discount_code` and `discount_satang`.
- Pictures go from the browser straight to Storage (`ImageUpload`); actions get the path or public URL only.
- Admin UI comes from `src/components/admin/` and looks like Pawstools: a shadcn `Sidebar` shell with a breadcrumb top bar, shadcn's neutral palette scoped by `:root:has([data-admin])` in `globals.css`, Geist with LINE Seed TH for Thai. Forms use `useAdminForm`; every Server Action answers with `FormState` (`{ ok, message? }` or `{ error }`); anything that cannot be undone asks through `ConfirmAction`. Tests sign in with `useAdminAndMember()` from `tests/helpers/test-admin.ts`.

## Checks before finishing

```sh
npm run typecheck
npm run test:scripts
npx prettier --check src tests scripts   # npm run format fixes it
npm run build
npm test        # starts its own dev server on :3100; needs Microsoft Edge
```
