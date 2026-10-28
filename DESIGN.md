# Pawsons design system

Flat pastel tiles, cream cards standing on solid "ledges", soft house colours,
one yellow button, one house pattern per screen, and almost no motion. Tokens
live in `src/app/globals.css` (`@theme` and `:root`); this file says how to use
them. Where the two disagree, `globals.css` wins. A living example of every
piece is at `/design`.

## Principles

- **Paper, not glass.** Flat colour and solid ledge shadows; no blur or gradients on surfaces.
- **One of each.** One content width, one main button, one transition speed, one pattern strength, one radius scale. Reuse before inventing.
- **Quiet.** Pattern at most once per screen; motion is state changes only.
- **Thai copy, English names.** Visible copy is Thai; character, house and product names stay English (`lang="en"`).

## Colour (28 tokens)

| Role    | Tokens                                                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Surface | `bg-paper` (page), `bg-cream` (cards, hover surface), `bg-paper-soft` (fields, chips, picture placeholders)                     |
| Text    | `text-ink`, `text-ink-soft`, `text-ink-muted`, `text-ink-faint` (not for essential text)                                        |
| Lines   | `border-line`, `border-line-strong`                                                                                             |
| Accent  | `bg-sun` + `text-sun-ink` (the one accent), `bg-navy` (dark button)                                                             |
| Status  | success `green` / `green-ink`; warning `amber` / `amber-ink`; info `blue-ink`; danger `danger` / `danger-ink` / `danger-tint`   |
| Houses  | tints `lavender`, `clover`, `forget`, `dandelion`; per-house `--band`, `--pattern`, `--house`, `--house-ink` from `houseVars()` |
| Ledges  | `ledge`, `ledge-2` (default), `ledge-warm` (yellow button), `ledge-navy`                                                        |

Before adding a token, check that no existing role fits.

## Type

One font for the whole site, Thai and English: FC Iconic Rounded (`public/fonts/fc-iconic-rounded.otf`,
one weight declared as 100-900 so the browser never fakes a bold). It is the Non-commercial edition:
get the commercial licence from Fontcraft before the shop goes live. LINE Seed EN/TH is only for `/admin`.

Fixed sizes: `text-caption` 12, `text-body-sm` 14, `text-body` 16, `text-lead` 18, `text-title` 24,
`text-heading` 32. None sets a line-height. Fluid headlines use `clamp()`; display sizes (48px and up)
may be arbitrary. A new size token must also be added to `src/lib/utils.ts`.

## Shape and shadow

Radius: `rounded-tile` 14 (pictures, inner tiles), `rounded-card-sm` 22 (cards), `rounded-card` 28
(tiles, large cards), `rounded-full` (pills, circles). Shadows: `shadow-soft`, `shadow-card`,
`shadow-ledge` (still cards), `shadow-ledge-sm`, `shadow-ledge-pressed`.

## Buttons

One main button: `pillButton()`, a yellow pill (`bg-sun text-sun-ink`) on a warm ledge. The secondary is
`pillButton({ variant: "secondary" })` (cream). Every button-like control uses `press` (the ledge rises
2px on hover and keyboard focus, sinks when pressed); cards that are links use `press-card`. Tune with
`--depth`, `--ledge`, `--ledge-2`; never write hover/active shadows by hand. Other pieces: `IconDisc`,
`textLink`, `ChipLink`, `BackButton`.

## Tiles and cards

`TextTile` (cream on a ledge), `PatternTile` (the house pattern), `HouseTile` (a house colour),
`LinkTile` (a destination in a flat tint), `Card` and `CardLink`. Tiles sit in a grid with `gap-3`
(phones) and `gap-4` (desktop).

## Pattern

The house pattern (`public/patterns/house-*.svg`) goes on at most one tile per screen, through the
`pattern-tile` utility (set `--band` and `--pattern` with `houseVars()`). Strength is the single
`--pattern-opacity`. Never in cards, products, carts, forms or shelves. There are no wavy edges. A character profile has two (the hero and the closing quiz invite), a full page apart, never on one screen.

## Layout

`wrap` is the page column (`min(1040px, 100% - 40px)`). Breakpoints: `md` 768px is the main split;
extras `xs` 480px (`max-xs`), `split` 861px, `tiny` (360px and narrower). Any other breakpoint is
written in rem. Detail pages start with `page-top` and the icon-only `BackButton`.
z-index: navbar and bottom nav `z-50`, skip link `z-100`. Inside one component a local overlap order (`z-1` to `z-3`, as in `HeroChibis`) is fine; it never competes with those layers.

## Motion

State changes only: colour, shadow and a small lift, 160ms ease-out
(`--default-transition-duration`). No bounces, springs, parallax, loops or scroll reveals. Under
`prefers-reduced-motion` every transition is instant. The exceptions are the home
character swap (GSAP, `HeroChibis`) and the animated webp pictures (the home chibis and the character profile cards). Animated webp always plays: browsers cannot pause it and the site does not swap in stills, so the two places behave alike.

## Pages

- Home: a text tile (`bg-dandelion`, flat) and the one pattern tile with `HeroChibis`; then three steps, the four houses as `LinkTile`s in their colours, a sample share card on a house tint, and a closing quiz invite. A "see all houses" link sits beside the houses heading. Sections live in `home-sections.tsx`. The yellow button appears only in the hero and the closing invite.
- Character profile: `PatternTile` portrait, `TextTile` copy, the quote, four picture cards (`CharacterSections`: a cream `Card` with a house-tint picture panel and a short text, alternating sides; kinds are The Why, The Vibe, At Their Best, The Catch, Common Myth, four of the five per character in picture order; copy in `character-sections.json`, pictures `public/characters/reference/extra/TYPE-N.webp`), a flat `HouseTile` for the house and its mates.
- House art: two versions per house. The coloured emblem (`houseEmblemSrc`, `public/houses/emblems/ID.webp`, 700 x 1000, transparent) is the large picture on the house profile, the house sections of `/houses` and the house tile of a character profile. The flat sigil (`houseSigilSrc`, SVG) is the icon: the picker circles, list headings, home tiles and the share card.
- House profile: `PatternTile` with the house emblem, `TextTile` copy, `CharacterTile` members.
- Result: one `PatternTile` with the character. Lists (`/characters`, `/houses`) have no pattern tile.
- Quiz: questions live in `src/lib/quiz-config.ts` (add, remove or reorder there; screens and scoring follow). Share: `/share/[type]` previews the exact PNG that `components/share/draw-story-card.ts` draws (house-colour page, one cream card on a ledge, one pattern panel).
- Characters shown as cards use `CharacterTile` (flat house tint behind the picture); faces use `FriendFace`; English keywords use `Keywords`.
- `HeroChibis` is the one place that uses GSAP; under reduced motion the swap is a plain fade with no movement.
- Contents: a list of `ContentCard`s (2 columns on phones, 4 from `md`, 12 at a time with "ดูเพิ่ม") under one filter bar: category chips (`chipButton`, yellow when on) on the left, a quieter language switch (segments on `paper-soft`, cream when on) on the right, and a live count ("8 เรื่อง") below. On phones the switch wraps under the chips. Both filters apply together; no matches shows a small note with "ดูทั้งหมด". A card is a 4:5 cover (a post without one shows a quiet picture icon, never the character's face), the title, then the author with a `LanguageTag` ("ไทย" / "English", each in its own language) and the type pill beneath. Tags stay off the cover because covers carry their own words. A post page puts the cover beside the language tag and the title (or the quote and its author) and links to the character.
- Shop: product cards (square picture, or a quiet picture icon; name, kind, price; a "หมด" tag when sold out and a "ทดสอบ" tag on sample products) under one row of kind chips with a live count, and a cart button with the piece count at the head. A product page puts the picture beside the price and a quantity stepper (limited by stock, 10 and what the cart holds). The cart is one list with a summary card (code box, discount, free shipping, total) and the one yellow pay button. Orders show a status pill (amber waiting, green paid, grey cancelled), the items, the address and a short history; an order waiting for payment offers "จ่ายต่อ" and a two-step cancel. A secondary "ออเดอร์ของฉัน" button sits beside the cart button at the head. Long lists (shop and contents) show 12 and a secondary "ดูเพิ่ม" button adds 12 more; the counter under the list reads "แสดง 12 จาก 30" and appears only above 12 items; a new filter starts again at the first page. A product with two or more pictures shows a square scroll-snap strip with a row of small pictures below (the main picture first, up to 5 more); nothing moves by itself and a single picture shows no row. Under a product, "สินค้าอื่นที่น่าสนใจ" lists up to 4 others (same character first, then same kind, never sold-out ones).
- Account sits at the end of the menu (`auth-control.tsx`). Signed out: a secondary pill "เข้าสู่ระบบ" on desktop, a fifth bottom-nav item on phones. Signed in: the person's picture (or initial) is a button that opens a small cream menu (name, email, "ออเดอร์ของฉัน", "ออกจากระบบ"); on phones it is the fifth bottom-nav item labelled "บัญชี" and the menu opens upward. Sign-out lives only in that menu. The phone top bar holds the logo alone. The menu is the shadcn `dropdown-menu` (Base UI), so keyboard, Escape and focus return come with it.

## States

Every page has loading (`Bone`, `LoadingStatus`), empty and error (`EmptyState`) states that are calm
and say what to do next.

## Admin

`/admin` has its own frame (`src/components/admin/admin-shell.tsx`) in LINE Seed, without the site nav or footer. Its pieces are imported from `src/components/admin/admin-ui.tsx`, which re-exports `ui/base` (class strings for cards, fields, labels, buttons), `ui/fields` (`AdminSelect`), `ui/feedback` (badges, notices, empty states), `ui/lists` (tables, phone rows, filter tabs, search, pager) and `ui/page` (header, editor layout, save bar): build new admin screens from those. Forms submit through `useAdminForm` so a refused save keeps what was typed.

On phones the admin has a slim top bar and a bottom tab bar (ภาพรวม, ออเดอร์, สินค้า, โพสต์, and "เพิ่มเติม" for สมาชิก, โค้ดส่วนลด and the way back to the site); the active tab sits on a small yellow pill. Lists are tables from `md` and `MobileRows` below it: one compact row per item (thumbnail, title, a muted detail line, the number or state on the right). The frame is centred (at most 1320px) and the working column stops at 1040px, so wide screens do not stretch tables and fields. Product and post forms are editors: the content on the left and a side panel on the right (`editorGrid`, `editorSide`) holding Save (`SavePanel`), the settings and filing; on phones they are one column with a sticky `SaveBar` above the tab bar. Pictures are tiles (`ImageUpload`): tap the tile to add or change, square for products, 4:5 for covers. Detail pages put the way back and the status in the header (`AdminHeader` `back` and `badge`). Anything that cannot be undone (delete a post or product, refund, cancel an order, delete a used code) goes through `ConfirmAction`: a button, then one panel that floats under it (kept 16px inside the screen), says what will happen and has the one red "ยืนยัน…"; Escape or a click outside closes it. In a page header the button is quiet text, apart from Save. Product and post forms ask before the page is left with unsaved changes (`useAdminForm(..., { guardLeave: true })`). The product list edits stock in place (`StockForm`); the order list downloads the same rows as CSV (`/admin/orders/export`). The overview leads with "ต้องทำ" (amber when something waits, a green check when nothing does), then the shop figures.

## Checks

`npm run check:design` scans `src/` (except `components/ui/` and `src/app/admin/`) and fails on: Tailwind default
text sizes, `text-[Npx]` under 48px, arbitrary radii, hex colours in class strings, Tailwind default
palette colours with a number (`bg-green-500`), and em dashes. Exceptions go in
`scripts/check-design.allow.json` with a reason. `npm run test:scripts` runs the rule tests.
