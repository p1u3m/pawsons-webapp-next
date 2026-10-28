# Pawsons (rebuild)

A little place to be you. Next.js 16, Tailwind v4, Supabase, Stripe.

```sh
npm install
npm run dev      # http://localhost:3000
```

Routes: `/`, `/characters`, `/characters/[type]`, `/houses`, `/houses/[house]`, `/quiz`, `/results/[type]`, `/share/[type]`, `/contents`, `/contents/[id]`, the sign-in routes `/auth/google`, `/auth/callback`, `/auth/complete`, and `/design` (style guide). The shop adds `/shop`, `/shop/[slug]`, `/shop/cart`, `/shop/orders`, `/shop/orders/[id]`, `/shop/order-result` and the Stripe webhook `/api/stripe/webhook`. Admins (profiles.role = 'admin') get `/admin`: overview, orders (shipping, cancelling unpaid ones), products (with pictures), contents, members (roles) and discount codes.

The first admin is set by hand in the Supabase SQL editor: `update public.profiles set role = 'admin' where id = (select id from auth.users where email = '<email>');`. After that, admins change roles in `/admin/members` (never their own).

## Setup

Copy `.env.local.example` to `.env.local` and fill in the project URL and publishable key (Supabase Dashboard, Project Settings, API Keys). Without it the site still builds and runs, with an empty contents page and sign-in turned off.

Google sign-in: create an OAuth client (Web application) in Google Cloud Console with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, enable the Google provider in Supabase (Authentication, Sign In / Providers) with its client ID and secret, and add `http://localhost:3000/**` to the redirect URLs (Authentication, URL Configuration).

Shop payments: put `STRIPE_MODE=sandbox`, a test secret key in `STRIPE_API_KEY` and the webhook signing secret in `STRIPE_WEBHOOK_SECRET` in `.env.local` (and in Vercel). On your machine run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and use the `whsec_` it prints; for the deployed site create a webhook endpoint at `<site>/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`. Without these the shop can still be browsed; paying shows a polite message. Test card: `4242 4242 4242 4242`, any future date and CVC.

## Pictures and sample listings

Product and cover pictures are uploaded in `/admin`. The script below still works for extra product pictures (the main picture is `shop_products.image_path`; up to 5 more, positions 1 to 5):

```sh
node scripts/add-shop-product-image.mjs <slug> <file>              # dry run
node scripts/add-shop-product-image.mjs <slug> <file> --apply      # first free position
node scripts/add-shop-product-image.mjs <slug> <file> --position 2 --replace --apply
node scripts/add-shop-product-image.mjs <slug> --remove 2 --apply
```

To see the "ดูเพิ่ม" button on a short list, add removable sample listings (24 products named `sample-...` and 14 posts titled `[ตัวอย่าง]...`, all without pictures) and take them off again when done:

```sh
node scripts/seed-sample-listings.mjs --apply
node scripts/seed-sample-listings.mjs --remove --apply
```

While samples are on, only the tests that count the real products and posts skip themselves (about 7); the rest still run. `--remove` deletes only rows that are exactly what the script made, never a real row that merely looks similar, and refuses to remove anything when it cannot read the orders.

See `DESIGN.md` for the design system (live example at `/design`) and `docs/superpowers/` for the spec and plans.
