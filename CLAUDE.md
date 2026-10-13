@AGENTS.md

# Pawsons (rebuild): project conventions

Read `DESIGN.md` for the design system and `docs/superpowers/specs/` for the design of this rebuild.

## Next.js 16

- Read `node_modules/next/dist/docs/` before using an API you are unsure of; this version differs from older training data.
- `params` / `searchParams` are Promises: `await` them.
- Mutations are Server Actions that check the user (or `isAdmin()`) first and finish with `revalidatePath`.

## Styling

- Tailwind v4 is the only styling system. `src/app/globals.css` is the one CSS file. Use the tokens in `DESIGN.md`; arbitrary values are for deliberate one-off shapes (and listed in `scripts/check-design.allow.json`).
- Reuse before writing: `pill-button.tsx`, `paper-ui.tsx`, `tiles.tsx`, `card.tsx`, `states.tsx`, `character-ui.tsx`. Repeated class strings become a component or a constant beside it; `cn()` resolves overrides.
- Class-string constants that server components import must not live in a `"use client"` file.
- shadcn primitives live in `src/components/ui/` (style `base-nova`); add them with the shadcn CLI when a phase needs one.
- Icons: `@phosphor-icons/react` only. Fonts: FC Iconic Rounded (site), LINE Seed (admin only); do not add others.
- Motion: state changes only (see DESIGN.md). GSAP is used only in `hero-chibis.tsx`.
- Routes with a fixed set of `generateStaticParams` set `dynamicParams = false`: the root `loading.tsx` streams, so `notFound()` alone would answer HTTP 200. `/contents/[id]` keeps `dynamicParams` on so new posts need no rebuild; a production server still answers 404 for unknown ids (the dev server streams 200), so its tests check the status only with `PW_PROD=1` against `next start -p 3100`.
- Copy shown to users is Thai. No em dashes in code or copy.

## Supabase

- Clients live in `src/lib/supabase/`. Public reads use `createPublicClient()` (no cookies) so those pages stay static; `server.ts` (cookies) is for route handlers and actions; `client.ts` is the browser client.
- Migrations live in `supabase/migrations/`, named with the exact version MCP `list_migrations` reports, with SQL tests in `supabase/tests/` (run with MCP `execute_sql`; passing ends in `TEST_OK`). Run the security and performance advisors after each one.
- `SUPABASE_SERVICE_ROLE_KEY` is for `scripts/` only; never import it from app code.
- `npm test` needs `.env.local`; the tests that use the database skip themselves without it.

## Checks before finishing

```sh
npm run typecheck
npm run check:design
npm run test:scripts
npx prettier --check src tests scripts   # npm run format fixes it
npm run build
npm test        # starts its own dev server on :3100; needs Microsoft Edge
```
