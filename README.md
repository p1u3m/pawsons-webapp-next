# Pawsons (rebuild)

A little place to be you. Next.js 16, Tailwind v4, Supabase, Stripe.

```sh
npm install
npm run dev      # http://localhost:3000
```

Routes: `/`, `/characters`, `/characters/[type]`, `/houses`, `/houses/[house]`, `/quiz`, `/results/[type]`, `/share/[type]`, `/contents`, `/contents/[id]`, the sign-in routes `/auth/google`, `/auth/callback`, `/auth/complete`, and `/design` (style guide). `/shop` comes in a later phase.

## Setup

Copy `.env.local.example` to `.env.local` and fill in the project URL and publishable key (Supabase Dashboard, Project Settings, API Keys). Without it the site still builds and runs, with an empty contents page and sign-in turned off.

Google sign-in: create an OAuth client (Web application) in Google Cloud Console with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, enable the Google provider in Supabase (Authentication, Sign In / Providers) with its client ID and secret, and add `http://localhost:3000/**` to the redirect URLs (Authentication, URL Configuration).

See `DESIGN.md` for the design system (live example at `/design`) and `docs/superpowers/` for the spec and plans.
