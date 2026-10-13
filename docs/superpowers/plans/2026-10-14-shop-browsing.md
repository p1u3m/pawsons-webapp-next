# Shop browsing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an "ออเดอร์ของฉัน" entry in `/shop` and the profile menu, "ดูเพิ่ม" paging (12 at a time) on `/shop` and `/contents`, a multi-picture gallery on `/shop/[slug]`, and a "สินค้าอื่นที่น่าสนใจ" strip under each product.

**Architecture:** Paging is a small client hook (`usePaged`) plus a shared `LoadMore` component used by the two existing client browsers. Extra product pictures live in a new `shop_product_images` table (public read, service-role write) and render through a client `ProductGallery` only when a product has more than one picture. Recommendations are a pure function over the products the page already loads. Two local scripts add extra pictures and seed removable sample listings.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind v4, Supabase (RLS + MCP migrations), Playwright, node:test for `scripts/`.

**Spec:** `docs/superpowers/specs/2026-10-14-shop-browsing-design.md`

## Global Constraints

- Tailwind v4 tokens only (see `DESIGN.md`); no new fonts; icons from `@phosphor-icons/react` only; no em dashes in code or copy; visible copy is Thai.
- Motion is state changes only: no auto-sliding, no smooth scroll animation (use `behavior: "auto"`), no bounces.
- Reuse before writing: `pillButton()`, `chipButton`, `ProductCard`, `Bone`/states, `cn()`. A class string used twice becomes a constant beside it. Class-string constants a server component imports must not live in a `"use client"` file.
- Supabase: migrations in `supabase/migrations/` named with the exact version MCP `list_migrations` reports; SQL tests in `supabase/tests/` end with `raise exception 'TEST_OK'`; run the security and performance advisors after the migration. `SUPABASE_SERVICE_ROLE_KEY` is for `scripts/` only (never import it in app code).
- Product pictures bucket `shop-product-images`: 5 MiB limit, `image/jpeg, image/png, image/webp, image/gif`.
- Page size is `12`. Extra pictures per product: at most `5` (positions 1 to 5), so at most 6 with the main picture.
- Tests that count products or posts assume no sample listings are on (see Task 6).
- Run checks before finishing: `npm run typecheck`, `npm run check:design`, `npm run test:scripts`, `npx prettier --check src tests scripts`, `npm run build`, `npm test` (the preview dev server on port 3000 must be stopped first; `npm test` starts its own on :3100).
- Git: commit after each task with the message given; end commit messages with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Do not push or merge; the person decides.

## Review Focus

1. Exactly 12 items show no "ดูเพิ่ม" and no counter; 13 items show "แสดง 12 จาก 13" and the button (Task 1 tests both).
2. Changing a filter while a later page is open returns to the first page; "ดูทั้งหมด" and filter changes never leave a stale count (Task 1).
3. After the last "ดูเพิ่ม" the button disappears: keyboard focus must land on the first new item, not fall to the page body (Task 1).
4. A product with no extra pictures, a deleted extra, or an unreadable picture path renders exactly as today with no thumbnail row; a hidden (inactive) product's extras are not readable by anyone (Tasks 4, 5).
5. Recommendations when fewer than 4 other products can be sold, or none: show what exists, hide the section when empty; never the product itself or a sold-out one (Task 3).
6. Sample listings on the live database must never make real data disappear or break counting tests, and `--remove` must never delete a real product or post (Task 6).

---

### Task 1: Paging for the shop and contents lists

**Files:**
- Create: `src/lib/paging.ts`, `src/lib/use-paged.ts`, `src/components/load-more.tsx`, `tests/paging.spec.ts`
- Modify: `src/components/shop/shop-browser.tsx`, `src/components/contents-browser.tsx`, `src/app/design/page.tsx`
- Test: `tests/paging.spec.ts` (pure), `tests/load-more.spec.ts` (UI, runs on `/design`)

**Interfaces:**
- Produces: `PAGE_SIZE = 12`; `visibleCount(total: number, pages: number): number`; `usePaged<T>(items: T[], resetKey: string)` returning `{ visible: T[]; count: number; total: number; hasMore: boolean; listRef: RefObject<HTMLUListElement | null>; more: () => void }`; `<LoadMore count total noun hasMore onMore />`.
- Consumes: `pillButton` from `@/components/pill-button`.

- [ ] **Step 1: Write the failing unit test**

Create `tests/paging.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { PAGE_SIZE, visibleCount } from "../src/lib/paging";

test("the page size is 12", () => {
  expect(PAGE_SIZE).toBe(12);
});

test("visibleCount shows one page at first, then one more page each time, never more than there is", () => {
  expect(visibleCount(30, 1)).toBe(12);
  expect(visibleCount(30, 2)).toBe(24);
  expect(visibleCount(30, 3)).toBe(30);
  expect(visibleCount(30, 9)).toBe(30);
  expect(visibleCount(12, 1)).toBe(12);
  expect(visibleCount(13, 1)).toBe(12);
  expect(visibleCount(5, 1)).toBe(5);
  expect(visibleCount(0, 1)).toBe(0);
});

test("visibleCount treats a bad page number as the first page", () => {
  for (const bad of [0, -2, Number.NaN, Number.POSITIVE_INFINITY, 1.5]) {
    expect(visibleCount(30, bad), String(bad)).toBe(12);
  }
  expect(visibleCount(-4, 1)).toBe(0);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx playwright test tests/paging.spec.ts` (stop the preview server on :3000 first).
Expected: FAIL, cannot find module `../src/lib/paging`.

- [ ] **Step 3: Write `src/lib/paging.ts`**

```ts
/** How many items a long list shows at first, and how many each "ดูเพิ่ม" adds. */
export const PAGE_SIZE = 12;

/** How many of `total` items show when `pages` pages are open. A bad page count means the first page. */
export function visibleCount(total: number, pages: number): number {
  const open = Number.isInteger(pages) && pages >= 1 ? pages : 1;
  return Math.min(Math.max(total, 0), open * PAGE_SIZE);
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx playwright test tests/paging.spec.ts`
Expected: PASS (3 tests). (`1.5` and `Infinity` are not integers so they fall back to the first page.)

- [ ] **Step 5: Write the hook and the component**

Create `src/lib/use-paged.ts`:

```ts
import { useEffect, useRef, useState } from "react";
import { visibleCount } from "./paging";

/**
 * Shows a long list a page at a time. `resetKey` names the current filter: when it changes the list
 * goes back to the first page. After "more", keyboard focus moves to the first new item's link.
 */
export function usePaged<T>(items: T[], resetKey: string) {
  const [state, setState] = useState({ key: resetKey, pages: 1 });
  const pages = state.key === resetKey ? state.pages : 1;
  const count = visibleCount(items.length, pages);
  const listRef = useRef<HTMLUListElement>(null);
  const focusAt = useRef<number | null>(null);

  useEffect(() => {
    if (focusAt.current === null) return;
    const links = listRef.current?.querySelectorAll<HTMLElement>(":scope > li a");
    links?.[focusAt.current]?.focus();
    focusAt.current = null;
  }, [count]);

  return {
    visible: items.slice(0, count),
    count,
    total: items.length,
    hasMore: count < items.length,
    listRef,
    more() {
      focusAt.current = count;
      setState({ key: resetKey, pages: pages + 1 });
    },
  };
}
```

Create `src/components/load-more.tsx`:

```tsx
"use client";

import { pillButton } from "@/components/pill-button";
import { PAGE_SIZE } from "@/lib/paging";

/** "แสดง 12 จาก 30 รายการ" and a "ดูเพิ่ม" button. Nothing at all while everything fits on one page. */
export function LoadMore({
  count,
  total,
  noun,
  hasMore,
  onMore,
}: {
  count: number;
  total: number;
  noun: string;
  hasMore: boolean;
  onMore: () => void;
}) {
  if (total <= PAGE_SIZE) return null;
  return (
    <div className="grid justify-items-center gap-3">
      <p aria-live="polite" data-testid="load-more-count" className="text-body-sm text-ink-muted">
        แสดง {count} จาก {total} {noun}
      </p>
      {hasMore ? (
        <button type="button" onClick={onMore} className={pillButton({ variant: "secondary" })}>
          ดูเพิ่ม
        </button>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 6: Use them in `ShopBrowser`**

In `src/components/shop/shop-browser.tsx` add imports `import { LoadMore } from "@/components/load-more";` and `import { usePaged } from "@/lib/use-paged";`. After `const shown = ...` add `const paged = usePaged(shown, kind);`. Replace the `<ul ...>{shown.map(...)}</ul>` block with:

```tsx
      <ul ref={paged.listRef} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {paged.visible.map((product) => (
          <li key={product.slug} className="min-w-0">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      <LoadMore
        count={paged.count}
        total={paged.total}
        noun="รายการ"
        hasMore={paged.hasMore}
        onMore={paged.more}
      />
```

(Keep the existing fragment and the top filter bar unchanged.)

- [ ] **Step 7: Use them in `ContentsBrowser`**

In `src/components/contents-browser.tsx` add the same two imports. After the `const shown = posts.filter(...)` statement add `const paged = usePaged(shown, `${category}|${language}`);`. Replace the final `<ul ...>{shown.map((post) => ...)}</ul>` with the same pattern: `<ul ref={paged.listRef} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">{paged.visible.map((post) => (<li key={post.id} className="min-w-0"><ContentCard post={post} /></li>))}</ul>` followed by `<LoadMore count={paged.count} total={paged.total} noun="เรื่อง" hasMore={paged.hasMore} onMore={paged.more} />`. Leave the empty-state block and the top counter as they are.

- [ ] **Step 8: Add demo lists to the design page**

In `src/app/design/page.tsx` import `ShopBrowser` from `@/components/shop/shop-browser` and `ContentsBrowser` from `@/components/contents-browser`. Above `function Group` add:

```tsx
const demoProducts: ProductRow[] = Array.from({ length: 30 }, (_, i) => ({
  ...sampleProduct,
  slug: `demo-${i + 1}`,
  title: `Demo ${i + 1}`,
  // 12 stickers (exactly one page) and 18 postcards (a page and a half).
  kind: i < 12 ? "sticker" : "postcard",
  sort_order: i,
}));
const demoPosts: ContentRow[] = Array.from({ length: 30 }, (_, i) => ({
  ...samplePost,
  id: 9000 + i,
  title: `เรื่องตัวอย่าง ${i + 1}`,
  category: i % 2 === 0 ? "situation" : "quote",
  language: i % 3 === 0 ? "en" : "th",
  character_type: "INFP",
}));
const demoCategories = [
  { slug: "situation", label: "สถานการณ์", layout: "situation", sort_order: 1 },
  { slug: "quote", label: "คำคม", layout: "quote", sort_order: 2 },
];
```

and, after the existing "Content card" group, add:

```tsx
      <Group title="Long lists (load more)">
        <div data-testid="load-more-shop" className="grid gap-4">
          <ShopBrowser products={demoProducts} />
        </div>
        <div data-testid="load-more-contents" className="grid gap-4">
          <ContentsBrowser posts={demoPosts} categories={demoCategories} />
        </div>
      </Group>
```

- [ ] **Step 9: Write the failing UI test**

Create `tests/load-more.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

const shop = (page: import("@playwright/test").Page) => page.getByTestId("load-more-shop");

test("a long shop list shows 12, adds 12 per press, and ends with no button", async ({ page }) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  const note = shop(page).getByTestId("load-more-count");
  await expect(cards).toHaveCount(12);
  await expect(note).toHaveText("แสดง 12 จาก 30 รายการ");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(24);
  await expect(note).toHaveText("แสดง 24 จาก 30 รายการ");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(30);
  await expect(note).toHaveText("แสดง 30 จาก 30 รายการ");
  await expect(shop(page).getByRole("button", { name: "ดูเพิ่ม" })).toHaveCount(0);
});

test("after ดูเพิ่ม, keyboard focus lands on the first new item, even when the button then disappears", async ({
  page,
}) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards.nth(12)).toBeFocused();
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).focus();
  await page.keyboard.press("Enter");
  await expect(cards.nth(24)).toBeFocused();
});

test("changing the filter returns a long list to its first page", async ({ page }) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  await shop(page).getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(24);
  await shop(page).getByRole("button", { name: "โปสการ์ด" }).click();
  // 18 postcards: one page of 12, with the rest behind the button.
  await expect(cards).toHaveCount(12);
  await expect(shop(page).getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 18 รายการ");
  await shop(page).getByRole("button", { name: "ทั้งหมด", exact: true }).click();
  await expect(cards).toHaveCount(12);
  await expect(shop(page).getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 30 รายการ");
});

test("exactly 12 items show no counter and no button; 13 or more do", async ({ page }) => {
  await page.goto("/design");
  const cards = shop(page).locator("ul a[href^='/shop/']");
  await shop(page).getByRole("button", { name: "สติ๊กเกอร์" }).click();
  await expect(cards).toHaveCount(12);
  await expect(shop(page).getByTestId("load-more-count")).toHaveCount(0);
  await expect(shop(page).getByRole("button", { name: "ดูเพิ่ม" })).toHaveCount(0);
  await shop(page).getByRole("button", { name: "โปสการ์ด" }).click();
  await expect(shop(page).getByRole("button", { name: "ดูเพิ่ม" })).toBeVisible();
});

test("the contents list pages the same way and its filters reset it", async ({ page }) => {
  await page.goto("/design");
  const box = page.getByTestId("load-more-contents");
  const cards = box.locator("ul a[href^='/contents/']");
  await expect(cards).toHaveCount(12);
  await expect(box.getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 30 เรื่อง");
  await box.getByRole("button", { name: "ดูเพิ่ม" }).click();
  await expect(cards).toHaveCount(24);
  await box.getByRole("button", { name: "คำคม" }).click();
  await expect(cards).toHaveCount(12);
  await expect(box.getByTestId("load-more-count")).toHaveText("แสดง 12 จาก 15 เรื่อง");
});

test("no sideways scroll on the long lists at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/design");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
```

The demo's stickers are exactly 12 and its postcards 18, so the fourth test pins the boundary in the browser. Also pin it in the data, with one more unit test in `tests/paging.spec.ts`:

```ts
test("12 or fewer items need no button, 13 do", () => {
  expect(visibleCount(12, 1) === 12).toBe(true); // everything shows: nothing left to add
  expect(visibleCount(13, 1) < 13).toBe(true); // one is hidden: the button is needed
});
```

- [ ] **Step 10: Run the UI tests**

Run: `npx playwright test tests/load-more.spec.ts tests/paging.spec.ts`
Expected: PASS (all). If the focus test fails, check that `listRef` is attached to the `<ul>` and that the `useEffect` depends on `count`.

- [ ] **Step 11: Check design rules and existing list tests**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/shop-ui.spec.ts tests/contents.spec.ts`
Expected: PASS (the real lists hold 8 items, so no button shows).

- [ ] **Step 12: Commit**

```bash
npx prettier --write src tests
git add src tests
git commit -m "Lists: show 12 at a time with ดูเพิ่ม on the shop and contents pages"
```

---

### Task 2: Entries to "ออเดอร์ของฉัน"

**Files:**
- Create: `src/components/shop/orders-link.tsx`, `tests/shop-nav.spec.ts`
- Modify: `src/app/shop/page.tsx`, `src/components/navigation/auth-control.tsx`
- Test: `tests/shop-nav.spec.ts`

**Interfaces:**
- Produces: `<OrdersLink />` (server-safe link button to `/shop/orders`); a "ออเดอร์ของฉัน" item in `ProfileMenu`.
- Consumes: `pillButton`, `DropdownMenuItem`, `signInBrowser`, `createTestUser`, `deleteTestUser` from `tests/helpers/test-user`.

- [ ] **Step 1: Write the failing test**

Create `tests/shop-nav.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { loadSupabaseEnv } from "./helpers/env";
import { createTestUser, deleteTestUser, signInBrowser, type TestUser } from "./helpers/test-user";

const { url, key } = loadSupabaseEnv();
test.skip(!url || !key, "needs .env.local with the Supabase URL and publishable key");

test("shop: the head has a link to my orders next to the cart", async ({ page }) => {
  await page.goto("/shop");
  const link = page.getByRole("link", { name: "ออเดอร์ของฉัน" });
  await expect(link).toHaveAttribute("href", "/shop/orders");
  await expect(page.getByRole("link", { name: /ตะกร้า/ })).toBeVisible();
});

test("shop: the head stays inside the screen at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/shop");
  await expect(page.getByRole("link", { name: "ออเดอร์ของฉัน" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe("signed in", () => {
  let user: TestUser | null = null;
  let setupError = "";
  test.beforeAll(async () => {
    try {
      user = await createTestUser();
    } catch (error) {
      setupError = String(error);
    }
  });
  test.afterAll(async () => {
    if (user) await deleteTestUser(user);
  });
  test.beforeEach(() => {
    test.skip(Boolean(setupError), setupError);
  });

  test("the profile menu on desktop has my orders above sign out, and it opens the page", async ({
    page,
    context,
  }) => {
    await signInBrowser(context, user!);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: /บัญชีของ/ }).click();
    const items = page.getByRole("menuitem");
    await expect(items.nth(0)).toHaveText("ออเดอร์ของฉัน");
    await expect(items.nth(1)).toHaveText("ออกจากระบบ");
    await items.nth(0).click();
    await expect(page).toHaveURL(/\/shop\/orders$/);
    await expect(page.getByRole("heading", { level: 1, name: "ออเดอร์ของฉัน" })).toBeVisible();
  });

  test("the profile menu on a phone has my orders too", async ({ page, context }) => {
    await signInBrowser(context, user!);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Mobile Bottom Navigation" })
      .getByRole("button")
      .click();
    await page.getByRole("menuitem", { name: "ออเดอร์ของฉัน" }).click();
    await expect(page).toHaveURL(/\/shop\/orders$/);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx playwright test tests/shop-nav.spec.ts`
Expected: FAIL (no "ออเดอร์ของฉัน" link / menu item).

- [ ] **Step 3: Write `OrdersLink`**

Create `src/components/shop/orders-link.tsx`:

```tsx
import Link from "next/link";
import { ReceiptIcon } from "@phosphor-icons/react/dist/ssr";
import { pillButton } from "@/components/pill-button";

/** A button to the person's orders. Signed-out visitors land on the page's sign-in prompt. */
export function OrdersLink() {
  return (
    <Link href="/shop/orders" className={pillButton({ variant: "secondary", size: "sm" })}>
      <ReceiptIcon size={20} weight="bold" aria-hidden="true" />
      ออเดอร์ของฉัน
    </Link>
  );
}
```

- [ ] **Step 4: Put it in the shop head**

In `src/app/shop/page.tsx` import `OrdersLink` from `@/components/shop/orders-link`, and replace `<CartLink />` in the header with:

```tsx
        <div className="flex flex-wrap gap-2">
          <OrdersLink />
          <CartLink />
        </div>
```

- [ ] **Step 5: Add the profile menu item**

In `src/components/navigation/auth-control.tsx` add `ReceiptIcon` to the `@phosphor-icons/react` import, and in `ProfileMenu` insert, between the `DropdownMenuSeparator` and the existing sign-out item:

```tsx
      <DropdownMenuItem
        render={<Link href="/shop/orders" />}
        className="min-h-11 gap-2.5 rounded-tile px-3 text-body-sm font-medium text-ink focus:bg-paper-soft focus:text-ink"
      >
        <ReceiptIcon className="size-[18px]" weight="bold" aria-hidden="true" />
        ออเดอร์ของฉัน
      </DropdownMenuItem>
```

- [ ] **Step 6: Run the tests**

Run: `npx playwright test tests/shop-nav.spec.ts tests/foundation.spec.ts tests/auth-nav.spec.ts` (omit a file if it does not exist: `ls tests | grep -i nav`).
Expected: PASS. If the menu item does not navigate, check that Base UI `Menu.Item` accepts `render` (it does in this version; see `node_modules/@base-ui/react` docs) and that the item has role `menuitem`.

- [ ] **Step 7: Update DESIGN.md and commit**

In `DESIGN.md`, in the Shop line, append "A secondary \"ออเดอร์ของฉัน\" button sits beside the cart button at the head." and in the Account line add "the menu holds \"ออเดอร์ของฉัน\" above \"ออกจากระบบ\"" (sign-out is then no longer the only item; keep the sentence about sign-out living only in that menu).

```bash
npx prettier --write src tests
git add src tests DESIGN.md
git commit -m "Shop: a way to my orders from the shop head and the profile menu"
```

---

### Task 3: Recommended products

**Files:**
- Create: `src/lib/shop/recommend.ts`, `src/components/shop/recommended-products.tsx`, `tests/shop-recommend.spec.ts`
- Modify: `src/app/shop/[slug]/page.tsx`
- Test: `tests/shop-recommend.spec.ts`, `tests/shop-product.spec.ts` (add one UI test)

**Interfaces:**
- Produces: `pickRecommended(current: ProductRow, all: ProductRow[], count?: number): ProductRow[]`; `<RecommendedProducts products={ProductRow[]} />` (renders nothing for an empty list).
- Consumes: `ProductRow` (`@/lib/shop/types`), `ProductCard`, `getProducts`.

- [ ] **Step 1: Write the failing unit test**

Create `tests/shop-recommend.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { pickRecommended } from "../src/lib/shop/recommend";
import type { ProductRow } from "../src/lib/shop/types";

function p(slug: string, over: Partial<ProductRow> = {}): ProductRow {
  return {
    slug,
    title: slug,
    description: "",
    kind: "sticker",
    character_type: null,
    price_satang: 5900,
    stock_qty: 5,
    active: true,
    is_test: false,
    sort_order: 100,
    image_path: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...over,
  };
}

const slugs = (rows: ProductRow[]) => rows.map((r) => r.slug);

test("same character first, then same kind, then shelf order", () => {
  const current = p("infp-sticker", { character_type: "INFP", kind: "sticker" });
  const all = [
    p("a-other", { character_type: "ESTJ", kind: "postcard" }),
    p("b-kind", { character_type: "ESTJ", kind: "sticker" }),
    p("infp-postcard", { character_type: "INFP", kind: "postcard" }),
    current,
    p("c-kind", { character_type: "ENFP", kind: "sticker" }),
    p("d-other", { character_type: "ESTJ", kind: "postcard" }),
  ];
  expect(slugs(pickRecommended(current, all))).toEqual([
    "infp-postcard",
    "b-kind",
    "c-kind",
    "a-other",
  ]);
});

test("never the product itself, a sold-out product or an inactive one", () => {
  const current = p("x");
  const all = [
    current,
    p("gone", { stock_qty: 0 }),
    p("off", { active: false }),
    p("ok-1"),
    p("ok-2"),
  ];
  expect(slugs(pickRecommended(current, all))).toEqual(["ok-1", "ok-2"]);
});

test("at most four by default, and the count can be changed", () => {
  const current = p("x");
  const all = [current, ...["a", "b", "c", "d", "e", "f"].map((s) => p(s))];
  expect(pickRecommended(current, all)).toHaveLength(4);
  expect(pickRecommended(current, all, 2)).toHaveLength(2);
});

test("nothing else to sell gives an empty list, and the order is stable", () => {
  const current = p("x");
  expect(pickRecommended(current, [current])).toEqual([]);
  expect(pickRecommended(current, [])).toEqual([]);
  const all = [current, p("a"), p("b"), p("c")];
  expect(slugs(pickRecommended(current, all))).toEqual(slugs(pickRecommended(current, all)));
});

test("a product with no character is ranked by kind only", () => {
  const current = p("x", { character_type: null, kind: "postcard" });
  const all = [current, p("s", { kind: "sticker", character_type: "INFP" }), p("pc", { kind: "postcard" })];
  expect(slugs(pickRecommended(current, all))).toEqual(["pc", "s"]);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx playwright test tests/shop-recommend.spec.ts`
Expected: FAIL, cannot find module `../src/lib/shop/recommend`.

- [ ] **Step 3: Write `recommend.ts`**

```ts
import type { ProductRow } from "./types";

/**
 * Other products to look at next: same character first, then same kind, then the rest in shelf
 * order (the order `all` already has). Sold-out and hidden products and the product itself are left
 * out. The order is fixed, so the page stays static and tests stay stable.
 */
export function pickRecommended(
  current: ProductRow,
  all: ProductRow[],
  count = 4,
): ProductRow[] {
  const rank = (p: ProductRow) =>
    current.character_type && p.character_type === current.character_type
      ? 0
      : p.kind === current.kind
        ? 1
        : 2;
  return all
    .filter((p) => p.slug !== current.slug && p.active && p.stock_qty > 0)
    .map((p, index) => ({ p, index, rank: rank(p) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.p);
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx playwright test tests/shop-recommend.spec.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Write the section component**

Create `src/components/shop/recommended-products.tsx`:

```tsx
import { ProductCard } from "@/components/shop/product-card";
import type { ProductRow } from "@/lib/shop/types";

/** "สินค้าอื่นที่น่าสนใจ": a short row of other products under a product page. Nothing when there are none. */
export function RecommendedProducts({ products }: { products: ProductRow[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="recommended" className="mx-auto mt-14 grid max-w-[920px] gap-4">
      <h2 id="recommended" className="text-title">
        สินค้าอื่นที่น่าสนใจ
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {products.map((product) => (
          <li key={product.slug} className="min-w-0">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 6: Use it on the product page**

In `src/app/shop/[slug]/page.tsx` import `RecommendedProducts` and `pickRecommended` (`@/lib/shop/recommend`). In `Page`, after the `product` null check, change the data loading to `const all = await getProducts();` and compute `const recommended = pickRecommended(product, all);` (keep `getProduct` for the product itself). Inside the returned wrapper `<div className="wrap page-top pb-16">`, after `</article>`, add `<RecommendedProducts products={recommended} />`.

- [ ] **Step 7: Add the failing page test, then see it pass**

Append to `tests/shop-product.spec.ts`:

```ts
test("product page: other products to look at, never the same one", async ({ page }) => {
  await page.goto("/shop/infp-sticker");
  const section = page.getByRole("region", { name: "สินค้าอื่นที่น่าสนใจ" });
  await expect(section).toBeVisible();
  const links = section.locator("a[href^='/shop/']");
  const count = await links.count();
  expect(count).toBeGreaterThanOrEqual(1);
  expect(count).toBeLessThanOrEqual(4);
  for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).not.toBe("/shop/infp-sticker");
  }
});
```

Run: `npx playwright test tests/shop-product.spec.ts tests/shop-recommend.spec.ts`
Expected: PASS. (If it ran before Step 6 it would fail on the missing section; that is the red step.)

- [ ] **Step 8: Commit**

```bash
npx prettier --write src tests
git add src tests
git commit -m "Shop: other products to look at under each product"
```

---

### Task 4: Table for extra product pictures

**Files:**
- Create: `supabase/migrations/<version>_shop_product_images.sql` (use the version MCP `list_migrations` reports after applying), `supabase/tests/shop-images.sql`
- Modify: `src/lib/supabase/database.types.ts`
- Test: `supabase/tests/shop-images.sql`

**Interfaces:**
- Produces: table `public.shop_product_images (id bigint identity, product_slug text, path text, sort_order smallint 1..5, created_at)` with `unique (product_slug, sort_order)`; the generated type `Database["public"]["Tables"]["shop_product_images"]`.

- [ ] **Step 1: Write the failing SQL test**

Create `supabase/tests/shop-images.sql`:

```sql
-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  n int;
begin
  insert into public.shop_products (slug, title, kind, price_satang, stock_qty, active) values
    ('zz-img', 'Img', 'sticker', 5000, 5, true),
    ('zz-img-off', 'Off', 'sticker', 5000, 5, false);
  insert into public.shop_product_images (product_slug, path, sort_order) values
    ('zz-img', 'zz-img/extra-1-1.jpg', 1),
    ('zz-img', 'zz-img/extra-2-1.jpg', 2),
    ('zz-img-off', 'zz-img-off/extra-1-1.jpg', 1);

  -- anyone can read the pictures of a product on sale, nobody can read a hidden product's pictures
  execute 'set local role anon';
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img';
  assert n = 2, 'anon reads the pictures of an active product, saw ' || n;
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img-off';
  assert n = 0, 'anon cannot read the pictures of a hidden product, saw ' || n;
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'x/y.jpg', 3);
    raise exception 'FAIL: anon inserted a picture';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  execute 'set local role authenticated';
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img';
  assert n = 2, 'a member reads the pictures too';
  begin
    update public.shop_product_images set path = 'hacked' where product_slug = 'zz-img';
    raise exception 'FAIL: a member updated a picture';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.shop_product_images where product_slug = 'zz-img';
    raise exception 'FAIL: a member deleted a picture';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  -- positions run 1 to 5 and cannot repeat for one product
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'a.jpg', 6);
    raise exception 'FAIL: position 6 was accepted';
  exception when check_violation then null; end;
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'a.jpg', 0);
    raise exception 'FAIL: position 0 was accepted';
  exception when check_violation then null; end;
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'dup.jpg', 1);
    raise exception 'FAIL: a repeated position was accepted';
  exception when unique_violation then null; end;

  -- removing a product removes its pictures
  delete from public.shop_products where slug = 'zz-img';
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img';
  assert n = 0, 'pictures go with the product';

  raise exception 'TEST_OK';
end $$;
```

- [ ] **Step 2: Run it to verify it fails**

Run it with MCP `execute_sql` (project `tqphcgacdvynjudbwoyu`) using the file's text.
Expected: error `relation "public.shop_product_images" does not exist` (not `TEST_OK`).

- [ ] **Step 3: Apply the migration**

With MCP `apply_migration` (name `shop_product_images`), query:

```sql
-- Extra pictures of a product, besides shop_products.image_path (the main one).
-- Written only by the service role (the scripts); anyone can read the pictures of a product on sale.
create table public.shop_product_images (
  id bigint generated always as identity primary key,
  product_slug text not null references public.shop_products (slug) on delete cascade on update cascade,
  path text not null check (char_length(path) between 3 and 200),
  sort_order smallint not null check (sort_order between 1 and 5),
  created_at timestamptz not null default now(),
  unique (product_slug, sort_order)
);

alter table public.shop_product_images enable row level security;

create policy shop_product_images_select_on_sale on public.shop_product_images
  for select to anon, authenticated
  using (exists (
    select 1 from public.shop_products p
    where p.slug = product_slug and p.active));

revoke all on public.shop_product_images from anon, authenticated;
grant select on public.shop_product_images to anon, authenticated;
```

Then run MCP `list_migrations`, take the new version, and save the same SQL as `supabase/migrations/<version>_shop_product_images.sql`.

- [ ] **Step 4: Run the SQL test and the advisors**

Re-run `supabase/tests/shop-images.sql`: Expected `TEST_OK`. Run MCP `get_advisors` for `security` and `performance`: Expected no new finding (the unique index covers the foreign key).

- [ ] **Step 5: Update the generated types**

Run MCP `generate_typescript_types` and replace `src/lib/supabase/database.types.ts` with the result, then `npx prettier --write src/lib/supabase/database.types.ts`. Run `git diff --stat src/lib/supabase/database.types.ts`: Expected only the new `shop_product_images` table block is added (if unrelated lines changed, revert the file and add only the new table block by hand, in the same style as `shop_order_items`). Run `npm run typecheck`: Expected PASS.

- [ ] **Step 6: Commit**

```bash
git add supabase src/lib/supabase/database.types.ts
git commit -m "Shop: a table for extra product pictures (public read, service-role write)"
```

---

### Task 5: Product gallery

**Files:**
- Create: `src/lib/shop/gallery.ts`, `src/components/shop/product-gallery.tsx`, `tests/shop-gallery.spec.ts`
- Modify: `src/lib/shop/products.ts`, `src/app/shop/[slug]/page.tsx`, `src/app/design/page.tsx`
- Test: `tests/shop-gallery.spec.ts` (pure + UI on `/design`)

**Interfaces:**
- Produces: `type GalleryImage = { src: string; alt: string }`; `buildGallery(title: string, mainPath: string | null, extraPaths: string[]): GalleryImage[]`; `getProductImagePaths(slug: string): Promise<string[]>` (never throws; `[]` on error); `<ProductGallery images={GalleryImage[]} />` for 2 or more images.
- Consumes: `productImageUrl` (`@/lib/shop/images`), `createPublicClient`, `isSlug`.

- [ ] **Step 1: Write the failing unit test**

Create `tests/shop-gallery.spec.ts` with the pure part first:

```ts
import { test, expect } from "@playwright/test";
import { buildGallery } from "../src/lib/shop/gallery";

const base = "/storage/v1/object/public/shop-product-images/";

test("the main picture comes first, then the extra ones in the order given", () => {
  const images = buildGallery("INFP · Sticker", "infp/main.jpg", ["infp/extra-1.jpg", "infp/extra-2.png"]);
  expect(images.map((i) => i.src.split(base)[1])).toEqual([
    "infp/main.jpg",
    "infp/extra-1.jpg",
    "infp/extra-2.png",
  ]);
});

test("alt text: the title for the first picture, then 'รูปที่ N จาก M'", () => {
  const images = buildGallery("INFP · Sticker", "a.jpg", ["b.jpg", "c.jpg"]);
  expect(images.map((i) => i.alt)).toEqual([
    "INFP · Sticker",
    "INFP · Sticker รูปที่ 2 จาก 3",
    "INFP · Sticker รูปที่ 3 จาก 3",
  ]);
});

test("a product with no main picture still shows its extras, and one with nothing shows none", () => {
  expect(buildGallery("T", null, ["x.jpg", "y.jpg"])).toHaveLength(2);
  expect(buildGallery("T", null, [])).toEqual([]);
  expect(buildGallery("T", "", [])).toEqual([]);
});

test("a path with spaces or unusual characters is encoded in the address", () => {
  const [image] = buildGallery("T", "my slug/a b.jpg", []);
  expect(image.src).toContain("my%20slug/a%20b.jpg");
});
```

(The test imports modules that read `NEXT_PUBLIC_SUPABASE_URL`; `tests/shop-lib.spec.ts` already does this for `images.ts`, so mirror how it loads env: if `productImageUrl` returns null in a test run without `.env.local`, call `loadSupabaseEnv()` from `./helpers/env` at the top of the file before the imports are used, exactly as `shop-lib.spec.ts` does.)

- [ ] **Step 2: Run it to verify it fails**

Run: `npx playwright test tests/shop-gallery.spec.ts`
Expected: FAIL, cannot find module `../src/lib/shop/gallery`.

- [ ] **Step 3: Write `gallery.ts`**

```ts
import { productImageUrl } from "./images";

export type GalleryImage = { src: string; alt: string };

/**
 * Every picture of a product in order: the main one, then the extra ones. The first picture is
 * described by the product's name; the others by "name รูปที่ N จาก M". A path that cannot be turned
 * into an address is left out.
 */
export function buildGallery(
  title: string,
  mainPath: string | null,
  extraPaths: string[],
): GalleryImage[] {
  const sources = [mainPath, ...extraPaths]
    .filter((path): path is string => Boolean(path))
    .map((path) => productImageUrl(path))
    .filter((src): src is string => src !== null);
  return sources.map((src, i) => ({
    src,
    alt: i === 0 ? title : `${title} รูปที่ ${i + 1} จาก ${sources.length}`,
  }));
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx playwright test tests/shop-gallery.spec.ts`
Expected: PASS.

- [ ] **Step 5: Add the query**

Append to `src/lib/shop/products.ts`:

```ts
/** The paths of a product's extra pictures in display order. Never throws: no pictures on any error. */
export async function getProductImagePaths(slug: string): Promise<string[]> {
  if (!isSlug(slug)) return [];
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("shop_product_images")
    .select("path")
    .eq("product_slug", slug)
    .order("sort_order");
  return error || !data ? [] : data.map((row) => row.path);
}
```

- [ ] **Step 6: Write the failing gallery UI test**

Add the demo to the design page first (so the test has something to hit), then append the UI tests. In `src/app/design/page.tsx` import `ProductGallery` from `@/components/shop/product-gallery` and `type GalleryImage` from `@/lib/shop/gallery`; above `function Group` add:

```tsx
const demoGallery: GalleryImage[] = [
  { src: "/characters/06_INFP.png", alt: "Demo" },
  { src: "/characters/01_INTJ.png", alt: "Demo รูปที่ 2 จาก 3" },
  { src: "/characters/faces/INFP.png", alt: "Demo รูปที่ 3 จาก 3" },
];
```

and after the "Long lists" group add:

```tsx
      <Group title="Product gallery">
        <div data-testid="gallery-demo" className="max-w-[380px]">
          <ProductGallery images={demoGallery} />
        </div>
      </Group>
```

Append to `tests/shop-gallery.spec.ts`:

```ts
test.describe("gallery on the design page", () => {
  test("one thumbnail per picture, the first one on, and the big strip holds every picture", async ({
    page,
  }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const thumbs = demo.getByRole("button", { name: /^ดูรูปที่/ });
    await expect(thumbs).toHaveCount(3);
    await expect(thumbs.nth(0)).toHaveAttribute("aria-pressed", "true");
    await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "false");
    await expect(demo.getByRole("list", { name: "รูปสินค้า" }).getByRole("listitem")).toHaveCount(3);
  });

  test("pressing a thumbnail moves the big strip to that picture, with no animation", async ({
    page,
  }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const strip = demo.getByRole("list", { name: "รูปสินค้า" });
    const thumbs = demo.getByRole("button", { name: /^ดูรูปที่/ });
    await thumbs.nth(2).click();
    await expect(thumbs.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(thumbs.nth(0)).toHaveAttribute("aria-pressed", "false");
    const { left, width } = await strip.evaluate((el) => ({
      left: el.scrollLeft,
      width: el.clientWidth,
    }));
    expect(Math.round(left / width)).toBe(2);
  });

  test("scrolling the strip by hand updates the thumbnail", async ({ page }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const strip = demo.getByRole("list", { name: "รูปสินค้า" });
    await strip.evaluate((el) => el.scrollTo({ left: el.clientWidth, behavior: "auto" }));
    await expect(demo.getByRole("button", { name: /^ดูรูปที่ 2/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("thumbnails work from the keyboard and are at least 44px to touch", async ({ page }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const thumbs = demo.getByRole("button", { name: /^ดูรูปที่/ });
    await thumbs.nth(1).focus();
    await page.keyboard.press("Enter");
    await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "true");
    const box = await thumbs.nth(1).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test("six thumbnails wrap inside a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/design");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
```

Run: `npx playwright test tests/shop-gallery.spec.ts -g "gallery on the design page"`
Expected: FAIL (the component does not exist yet; typecheck of the design page also fails).

- [ ] **Step 7: Write the component**

Create `src/components/shop/product-gallery.tsx`. Copy the focus-ring classes that `chipButton` in `src/components/paper-ui.tsx` relies on (look for a shared focus-visible rule in `src/app/globals.css`; if focus comes from a global rule, nothing extra is needed):

```tsx
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { GalleryImage } from "@/lib/shop/gallery";
import { cn } from "@/lib/utils";

/**
 * A square strip of pictures you can scroll or swipe (each picture snaps in place), and a row of
 * small pictures below that jump to one. Used from two pictures up; one picture needs no gallery.
 * Nothing moves by itself and nothing animates.
 */
export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLUListElement>(null);

  // Keep the thumbnail in step with the picture that is mostly in view.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const slides = Array.from(el.children);
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(slides.indexOf(entry.target));
        }
      },
      { root: el, threshold: 0.6 },
    );
    slides.forEach((slide) => watcher.observe(slide));
    return () => watcher.disconnect();
  }, [images.length]);

  function show(index: number) {
    const el = strip.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "auto" });
    setActive(index);
  }

  return (
    <div className="grid gap-3">
      <ul
        ref={strip}
        aria-label="รูปสินค้า"
        className="flex aspect-square snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-card-sm bg-paper-soft [scrollbar-width:none]"
      >
        {images.map((image, i) => (
          <li key={image.src} className="relative size-full shrink-0 snap-center">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              preload={i === 0}
              sizes="(max-width: 767px) 92vw, 380px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2">
        {images.map((image, i) => (
          <li key={image.src}>
            <button
              type="button"
              aria-label={`ดูรูปที่ ${i + 1} จาก ${images.length}`}
              aria-pressed={active === i}
              onClick={() => show(i)}
              className={cn(
                "relative block size-14 overflow-hidden rounded-tile bg-paper-soft ring-2 ring-transparent aria-pressed:ring-ink",
                // 14 x 4px = 56px picture; the touch area is padded to 44px+ by being 56px square.
              )}
            >
              <Image src={image.src} alt="" fill sizes="56px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

Remove the stray comment inside `cn(...)` before committing (it is only a reminder that 56px already exceeds the 44px touch minimum). `[scrollbar-width:none]` hides the scroll bar on the strip; if `npm run check:design` flags it, add an entry with a reason ("hide the scroll bar on the picture strip") to `scripts/check-design.allow.json` following the existing entries' shape.

- [ ] **Step 8: Use it on the product page**

In `src/app/shop/[slug]/page.tsx` import `ProductGallery`, `buildGallery` (`@/lib/shop/gallery`) and `getProductImagePaths` (`@/lib/shop/products`). In `Page`, load `const extraPaths = await getProductImagePaths(product.slug);` (add it to the same `await` as the others where practical with `Promise.all`) and compute `const gallery = buildGallery(product.title, product.image_path, extraPaths);`. Replace the picture `<div className="relative aspect-square ...">...</div>` block with:

```tsx
        {gallery.length >= 2 ? (
          <ProductGallery images={gallery} />
        ) : (
          <div className="relative aspect-square overflow-hidden rounded-card-sm bg-paper-soft">
            {src ? (
              <Image
                src={src}
                alt=""
                fill
                preload
                sizes="(max-width: 767px) 92vw, 380px"
                className="object-cover"
              />
            ) : (
              <PicturePlaceholder />
            )}
          </div>
        )}
```

(The single-picture branch is the current markup, unchanged, so a product with one picture or none looks exactly as today.)

- [ ] **Step 9: Run the tests**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/shop-gallery.spec.ts tests/shop-product.spec.ts tests/shop-ui.spec.ts`
Expected: PASS. If the scroll-follow test is flaky, check the observer threshold (0.6) and that each `li` is exactly the strip's width (`size-full shrink-0`).

- [ ] **Step 10: Commit**

```bash
npx prettier --write src tests
git add src tests scripts
git commit -m "Shop: a picture gallery on the product page when a product has more than one picture"
```

---

### Task 6: Scripts to add pictures and to seed removable sample listings

**Files:**
- Create: `scripts/lib/shop-images.mjs`, `scripts/shop-images.test.mjs`, `scripts/add-shop-product-image.mjs`, `scripts/lib/sample-listings.mjs`, `scripts/sample-listings.test.mjs`, `scripts/seed-sample-listings.mjs`, `tests/helpers/samples.ts`
- Modify: `tests/shop-ui.spec.ts`, `tests/contents.spec.ts`
- Test: `scripts/*.test.mjs` (`npm run test:scripts`)

**Interfaces:**
- Produces (`scripts/lib/shop-images.mjs`): `ALLOWED_EXTENSIONS`, `MAX_BYTES = 5242880`, `contentTypeFor(filename): string | null`, `extraImagePath(slug, position, filename, now = Date.now()): string`, `checkExtraImage({ slug, position, filename, bytes }): string | null` (an error message in English, or `null` when fine).
- Produces (`scripts/lib/sample-listings.mjs`): `SAMPLE_PRODUCT_PREFIX = "sample-"`, `SAMPLE_POST_PREFIX = "[ตัวอย่าง]"`, `sampleProducts(count = 24)`, `samplePosts(categorySlugs, count = 14)`, `isSampleProduct(row)`, `isSamplePost(row)`.
- Produces (`tests/helpers/samples.ts`): `samplesPresent(): Promise<boolean>`.

- [ ] **Step 1: Write the failing script tests**

Create `scripts/shop-images.test.mjs`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_BYTES,
  checkExtraImage,
  contentTypeFor,
  extraImagePath,
} from "./lib/shop-images.mjs";

test("only jpeg, png, webp and gif files are accepted, by extension", () => {
  assert.equal(contentTypeFor("a.JPG"), "image/jpeg");
  assert.equal(contentTypeFor("a.jpeg"), "image/jpeg");
  assert.equal(contentTypeFor("a.png"), "image/png");
  assert.equal(contentTypeFor("a.webp"), "image/webp");
  assert.equal(contentTypeFor("a.gif"), "image/gif");
  assert.equal(contentTypeFor("a.svg"), null);
  assert.equal(contentTypeFor("a"), null);
  assert.equal(contentTypeFor("noext."), null);
});

test("the path is slug/extra-<position>-<time>.<ext>, extension lowercased", () => {
  assert.equal(extraImagePath("infp-sticker", 2, "Photo One.PNG", 1700000000000), "infp-sticker/extra-2-1700000000000.png");
});

test("checkExtraImage rejects a bad slug, a bad position, a wrong type and a big file", () => {
  const ok = { slug: "infp-sticker", position: 1, filename: "a.jpg", bytes: 1000 };
  assert.equal(checkExtraImage(ok), null);
  assert.match(checkExtraImage({ ...ok, slug: "Bad Slug" }), /slug/);
  for (const position of [0, 6, 1.5, Number.NaN]) {
    assert.match(checkExtraImage({ ...ok, position }), /position/);
  }
  assert.match(checkExtraImage({ ...ok, filename: "a.svg" }), /type/);
  assert.match(checkExtraImage({ ...ok, bytes: MAX_BYTES + 1 }), /5 MiB/);
  assert.match(checkExtraImage({ ...ok, bytes: 0 }), /empty/);
  assert.equal(checkExtraImage({ ...ok, bytes: MAX_BYTES }), null);
});
```

Create `scripts/sample-listings.test.mjs`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SAMPLE_POST_PREFIX,
  SAMPLE_PRODUCT_PREFIX,
  isSamplePost,
  isSampleProduct,
  sampleProducts,
  samplePosts,
} from "./lib/sample-listings.mjs";

test("sample products are marked, unique, valid and cannot be bought for real", () => {
  const rows = sampleProducts();
  assert.equal(rows.length, 24);
  assert.equal(new Set(rows.map((r) => r.slug)).size, 24);
  for (const r of rows) {
    assert.ok(r.slug.startsWith(SAMPLE_PRODUCT_PREFIX));
    assert.match(r.slug, /^[a-z0-9][a-z0-9-]{0,59}$/);
    assert.equal(r.is_test, true);
    assert.equal(r.image_path, null);
    assert.ok(r.price_satang >= 1000 && r.price_satang <= 10000000);
    assert.ok(["sticker", "postcard"].includes(r.kind));
    assert.match(r.character_type, /^[EI][SN][TF][JP]$/);
    assert.ok(r.title.length >= 1 && r.title.length <= 80);
    assert.ok(r.stock_qty > 0);
    assert.equal(r.active, true);
  }
  assert.ok(rows.some((r) => r.kind === "sticker") && rows.some((r) => r.kind === "postcard"));
});

test("sample posts carry the marker, use the given categories, and mix languages", () => {
  const rows = samplePosts(["situation", "quote"]);
  assert.equal(rows.length, 14);
  for (const r of rows) {
    assert.ok(r.title.startsWith(SAMPLE_POST_PREFIX));
    assert.ok(["situation", "quote"].includes(r.category));
    assert.equal(r.cover_image_url, null);
    assert.match(r.character_type, /^[EI][SN][TF][JP]$/);
    assert.ok(["th", "en"].includes(r.language));
  }
  assert.ok(rows.some((r) => r.language === "th") && rows.some((r) => r.language === "en"));
});

test("samplePosts needs at least one category", () => {
  assert.throws(() => samplePosts([]), /categor/);
});

test("only rows with the marker count as samples, so real rows are never removed", () => {
  assert.equal(isSampleProduct({ slug: "sample-3", is_test: true }), true);
  assert.equal(isSampleProduct({ slug: "sample-3", is_test: false }), false);
  assert.equal(isSampleProduct({ slug: "infp-sticker", is_test: true }), false);
  assert.equal(isSamplePost({ title: "[ตัวอย่าง] เรื่องที่ 1" }), true);
  assert.equal(isSamplePost({ title: "เรื่องจริง [ตัวอย่าง]" }), false);
  assert.equal(isSamplePost({ title: "" }), false);
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm run test:scripts`
Expected: FAIL, cannot find the two `./lib/*.mjs` modules.

- [ ] **Step 3: Write the two helper modules**

Create `scripts/lib/shop-images.mjs`:

```js
// Rules for the extra pictures of a product (the bucket allows 5 MiB of jpeg, png, webp or gif).
export const MAX_BYTES = 5242880;
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
export const ALLOWED_EXTENSIONS = Object.keys(TYPES);

const extensionOf = (filename) => {
  const dot = filename.lastIndexOf(".");
  return dot < 0 ? "" : filename.slice(dot + 1).toLowerCase();
};

/** The content type for a file name, or null for a type the bucket does not accept. */
export function contentTypeFor(filename) {
  return TYPES[extensionOf(filename)] ?? null;
}

/** Where the picture goes in the bucket: <slug>/extra-<position>-<time>.<extension>. */
export function extraImagePath(slug, position, filename, now = Date.now()) {
  return `${slug}/extra-${position}-${now}.${extensionOf(filename)}`;
}

/** An English message saying what is wrong, or null when the picture can be added. */
export function checkExtraImage({ slug, position, filename, bytes }) {
  if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug)) return `"${slug}" is not a product slug`;
  if (!Number.isInteger(position) || position < 1 || position > 5) {
    return "position must be a whole number from 1 to 5";
  }
  if (!contentTypeFor(filename)) return `file type not allowed (use ${ALLOWED_EXTENSIONS.join(", ")})`;
  if (!(bytes > 0)) return "the file is empty";
  if (bytes > MAX_BYTES) return "the file is bigger than 5 MiB";
  return null;
}
```

Create `scripts/lib/sample-listings.mjs`:

```js
// Rows for trying out long lists. Every row carries a marker, so they can be removed and nothing else.
export const SAMPLE_PRODUCT_PREFIX = "sample-";
export const SAMPLE_POST_PREFIX = "[ตัวอย่าง]";

const TYPES = [
  "INTJ", "INTP", "ENTJ", "ENTP", "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ", "ISTP", "ISFP", "ESTP", "ESFP",
];

/** `count` sample products without pictures. They are test products: they cannot be bought in live mode. */
export function sampleProducts(count = 24) {
  return Array.from({ length: count }, (_, i) => {
    const type = TYPES[i % TYPES.length];
    const sticker = i % 2 === 0;
    return {
      slug: `${SAMPLE_PRODUCT_PREFIX}${String(i + 1).padStart(2, "0")}-${type.toLowerCase()}-${sticker ? "sticker" : "postcard"}`,
      title: `${type} · ${sticker ? "Sticker" : "Postcard"} (ตัวอย่าง)`,
      description: "ข้อมูลตัวอย่างสำหรับดูหน้ารายการยาว ๆ",
      kind: sticker ? "sticker" : "postcard",
      character_type: type,
      price_satang: sticker ? 5900 : 7900,
      stock_qty: 20,
      active: true,
      is_test: true,
      sort_order: 200 + i,
      image_path: null,
    };
  });
}

/** `count` sample posts without a cover, in the given categories, in Thai and English. */
export function samplePosts(categorySlugs, count = 14) {
  if (categorySlugs.length === 0) throw new Error("need at least one category to put sample posts in");
  return Array.from({ length: count }, (_, i) => {
    const english = i % 3 === 0;
    return {
      category: categorySlugs[i % categorySlugs.length],
      character_type: TYPES[(i * 5) % TYPES.length],
      situation_no: null,
      title: `${SAMPLE_POST_PREFIX} ${english ? `Sample story ${i + 1}` : `เรื่องตัวอย่างที่ ${i + 1}`}`,
      body_1: english ? "A sample story for trying out long lists." : "เรื่องตัวอย่างสำหรับดูหน้ารายการยาว ๆ",
      body_2: null,
      quote_author: null,
      cover_image_url: null,
      language: english ? "en" : "th",
    };
  });
}

export const isSampleProduct = (row) =>
  typeof row.slug === "string" && row.slug.startsWith(SAMPLE_PRODUCT_PREFIX) && row.is_test === true;

export const isSamplePost = (row) =>
  typeof row.title === "string" && row.title.startsWith(SAMPLE_POST_PREFIX);
```

- [ ] **Step 4: Run them to verify they pass**

Run: `npm run test:scripts`
Expected: PASS (existing script tests plus the new ones).

- [ ] **Step 5: Write the picture script**

Create `scripts/add-shop-product-image.mjs`:

```js
// Add an extra picture to a product (position 1 to 5; the main picture stays shop_products.image_path).
//   node scripts/add-shop-product-image.mjs <slug> <file> [--position N]               (dry run)
//   node scripts/add-shop-product-image.mjs <slug> <file> [--position N] --apply
//   node scripts/add-shop-product-image.mjs <slug> <file> --position N --replace --apply
//   node scripts/add-shop-product-image.mjs <slug> --remove N --apply
// Needs .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (only for --apply),
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Nothing secret is printed.
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename } from "node:path";
import { checkExtraImage, contentTypeFor, extraImagePath } from "./lib/shop-images.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const apply = flag("--apply");
const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const slug = args[0];
if (!slug || slug.startsWith("--")) fail("usage: add-shop-product-image.mjs <slug> <file> [--position N] [--replace] [--apply]");

const key = apply ? need("SUPABASE_SERVICE_ROLE_KEY") : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), key, { auth: { persistSession: false } });
const BUCKET = "shop-product-images";

const { data: product } = await db.from("shop_products").select("slug,title").eq("slug", slug).maybeSingle();
if (!product) fail(`No product with the slug "${slug}"`);
const { data: existing, error: listError } = await db
  .from("shop_product_images")
  .select("id,path,sort_order")
  .eq("product_slug", slug)
  .order("sort_order");
if (listError) fail(`Cannot read the pictures: ${listError.message}`);

if (flag("--remove")) {
  const position = Number(value("--remove"));
  const row = existing.find((r) => r.sort_order === position);
  if (!row) fail(`"${slug}" has no picture at position ${position}`);
  console.log(`${apply ? "removing" : "would remove"} ${row.path} (position ${position})`);
  if (apply) {
    const { error } = await db.from("shop_product_images").delete().eq("id", row.id);
    if (error) fail(`Cannot remove the row: ${error.message}`);
    await db.storage.from(BUCKET).remove([row.path]);
    console.log("done");
  }
  process.exit(0);
}

const file = args[1];
if (!file || file.startsWith("--")) fail("Give the picture file after the slug");
const bytes = statSync(file).size;
const taken = new Set(existing.map((r) => r.sort_order));
const position = value("--position") ? Number(value("--position")) : [1, 2, 3, 4, 5].find((n) => !taken.has(n));
const problem = checkExtraImage({ slug, position, filename: file, bytes });
if (problem) fail(problem);
if (taken.has(position) && !flag("--replace")) {
  fail(`Position ${position} of "${slug}" is already used; pass --replace to swap it`);
}

const path = extraImagePath(slug, position, basename(file));
console.log(`${apply ? "uploading" : "would upload"} ${file} (${bytes} bytes) to ${path} as position ${position} of "${product.title}"`);
if (!apply) process.exit(0);

const { error: upError } = await db.storage
  .from(BUCKET)
  .upload(path, readFileSync(file), { contentType: contentTypeFor(file) });
if (upError) fail(`Cannot upload: ${upError.message}`);
const old = existing.find((r) => r.sort_order === position);
if (old) await db.from("shop_product_images").delete().eq("id", old.id);
const { error: rowError } = await db
  .from("shop_product_images")
  .insert({ product_slug: slug, path, sort_order: position });
if (rowError) {
  await db.storage.from(BUCKET).remove([path]);
  fail(`Cannot save the row (the upload was undone): ${rowError.message}`);
}
if (old) await db.storage.from(BUCKET).remove([old.path]);
console.log("done");
```

- [ ] **Step 6: Write the seed script**

Create `scripts/seed-sample-listings.mjs`:

```js
// Sample products and posts for trying out long lists. Every row carries a marker, so --remove deletes
// them and nothing else. They live on the real database until you remove them.
//   node scripts/seed-sample-listings.mjs              (dry run: prints what it would do)
//   node scripts/seed-sample-listings.mjs --apply      (adds 24 products and 14 posts)
//   node scripts/seed-sample-listings.mjs --remove --apply
// While samples are on, tests that count the real products and posts skip themselves.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import {
  SAMPLE_POST_PREFIX,
  SAMPLE_PRODUCT_PREFIX,
  isSamplePost,
  isSampleProduct,
  samplePosts,
  sampleProducts,
} from "./lib/sample-listings.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apply = process.argv.includes("--apply");
const remove = process.argv.includes("--remove");
const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const key = apply ? need("SUPABASE_SERVICE_ROLE_KEY") : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), key, { auth: { persistSession: false } });
const check = (error, what) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

if (remove) {
  const { data: products, error: pe } = await db
    .from("shop_products")
    .select("slug,is_test")
    .like("slug", `${SAMPLE_PRODUCT_PREFIX}%`);
  check(pe, "Cannot list the sample products");
  const mine = products.filter(isSampleProduct).map((p) => p.slug);
  const { data: ordered } = apply
    ? await db.from("shop_order_items").select("product_slug").in("product_slug", mine)
    : { data: [] };
  const inOrders = new Set((ordered ?? []).map((r) => r.product_slug));
  const removable = mine.filter((slug) => !inOrders.has(slug));
  for (const slug of inOrders) console.log(`keeping ${slug}: an order mentions it`);
  const { data: posts, error: oe } = await db
    .from("contents")
    .select("id,title")
    .like("title", `${SAMPLE_POST_PREFIX}%`);
  check(oe, "Cannot list the sample posts");
  const postIds = posts.filter(isSamplePost).map((p) => p.id);
  console.log(`${apply ? "removing" : "would remove"} ${removable.length} products and ${postIds.length} posts`);
  if (apply) {
    if (removable.length) check((await db.from("shop_products").delete().in("slug", removable)).error, "Cannot remove products");
    if (postIds.length) check((await db.from("contents").delete().in("id", postIds)).error, "Cannot remove posts");
    console.log("done");
  }
} else {
  const { data: categories, error } = await db.from("content_categories").select("slug").order("sort_order");
  check(error, "Cannot read the categories");
  const products = sampleProducts();
  const posts = samplePosts(categories.map((c) => c.slug));
  console.log(`${apply ? "adding" : "would add"} ${products.length} products and ${posts.length} posts (all marked as samples)`);
  if (apply) {
    check((await db.from("shop_products").upsert(products, { onConflict: "slug" })).error, "Cannot write products");
    const { data: have } = await db.from("contents").select("title").like("title", `${SAMPLE_POST_PREFIX}%`);
    const titles = new Set((have ?? []).map((r) => r.title));
    const fresh = posts.filter((p) => !titles.has(p.title));
    if (fresh.length) check((await db.from("contents").insert(fresh)).error, "Cannot write posts");
    console.log("done. Remember: tests that count products or posts skip themselves until you run --remove --apply");
  }
}
```

- [ ] **Step 7: Dry-run the scripts**

Run: `node scripts/seed-sample-listings.mjs` and `node scripts/seed-sample-listings.mjs --remove`
Expected: both print "would add 24 products and 14 posts" and "would remove 0 products and 0 posts" and write nothing. Run: `node scripts/add-shop-product-image.mjs infp-sticker public/characters/06_INFP.png`
Expected: prints "would upload ... as position 1 of ..." and writes nothing. Do NOT run any `--apply` here; Step 10 asks the person.

- [ ] **Step 8: Make the counting tests skip while samples are on**

Create `tests/helpers/samples.ts`:

```ts
import { createClient } from "@supabase/supabase-js";
import { loadSupabaseEnv } from "./env";

/** True while sample products or posts are on the database (see scripts/seed-sample-listings.mjs). */
export async function samplesPresent(): Promise<boolean> {
  const { url, key } = loadSupabaseEnv();
  if (!url || !key) return false;
  const db = createClient(url, key, { auth: { persistSession: false } });
  const [products, posts] = await Promise.all([
    db.from("shop_products").select("slug", { count: "exact", head: true }).like("slug", "sample-%"),
    db.from("contents").select("id", { count: "exact", head: true }).like("title", "[ตัวอย่าง]%"),
  ]);
  return (products.count ?? 0) > 0 || (posts.count ?? 0) > 0;
}
```

In `tests/shop-ui.spec.ts` and `tests/contents.spec.ts` add, after the imports and the existing `test.skip(!url || !key, ...)` line:

```ts
import { samplesPresent } from "./helpers/samples";

test.beforeEach(async () => {
  test.skip(
    await samplesPresent(),
    "sample listings are on: run node scripts/seed-sample-listings.mjs --remove --apply",
  );
});
```

(Place the import with the other imports. In `shop-ui.spec.ts` this also covers the design-page tests in that file, which is acceptable: they re-run as soon as samples are removed.)

- [ ] **Step 9: Run the checks**

Run: `npm run test:scripts && npm run typecheck && npx prettier --check scripts tests && npx playwright test tests/shop-ui.spec.ts tests/contents.spec.ts`
Expected: PASS (no samples are on yet, so nothing is skipped).

- [ ] **Step 10: Commit; then ask the person before touching the live database**

```bash
npx prettier --write scripts tests
git add scripts tests
git commit -m "Scripts: add extra product pictures, and seed removable sample listings"
```

STOP here and ask the person: "ผมจะรัน `node scripts/seed-sample-listings.mjs --apply` เพื่อเพิ่มสินค้าตัวอย่าง 24 ชิ้นและโพสต์ตัวอย่าง 14 เรื่องลงฐานข้อมูลจริง (ลบได้ด้วย `--remove --apply`) ตกลงไหม" Run `--apply` only after a clear yes. Run the full `npm test` BEFORE seeding (Task 7), not after.

---

### Task 7: Docs and the final gate

**Files:**
- Modify: `DESIGN.md`, `README.md`, `CLAUDE.md`, `docs/superpowers/specs/2026-10-14-shop-browsing-design.md`
- Test: the full check list

- [ ] **Step 1: Update the docs**

- `DESIGN.md`: in the Shop line add the load-more rule ("lists show 12 and a \"ดูเพิ่ม\" button adds 12; the counter reads \"แสดง 12 จาก 30\"; Contents works the same"), the gallery rule ("a product with two or more pictures shows a square scroll-snap strip with a row of small pictures below; nothing moves by itself; one picture shows no row") and the recommendations rule ("under a product, \"สินค้าอื่นที่น่าสนใจ\": up to 4, same character first, then same kind"). In the Contents line add "shows 12 at a time with ดูเพิ่ม".
- `README.md`: add a short "Pictures and samples" section: how to add an extra picture (`node scripts/add-shop-product-image.mjs <slug> <file> --apply`, positions 1 to 5, `--remove N`) and how to put sample listings on and take them off (`seed-sample-listings.mjs`, with the warning that count tests skip while they are on).
- `CLAUDE.md`: under "Shop and Stripe" add one line: "Extra pictures are in `shop_product_images` (written by `scripts/add-shop-product-image.mjs`); sample listings carry the markers `sample-` and `[ตัวอย่าง]` and must be removed (`seed-sample-listings.mjs --remove --apply`) before `npm test` counts real data."
- Spec: change the status line to "สถานะ: ทำเสร็จ รอตรวจรับ" in `2026-10-14-shop-browsing-design.md`.

- [ ] **Step 2: Run the whole check list (samples off)**

Run, stopping the preview server on :3000 first:

```bash
npm run typecheck && npm run check:design && npm run test:scripts && npx prettier --check src tests scripts && npm run build && npm test
```

Expected: all PASS with no skipped test caused by samples. Also run the advisors once more (MCP `get_advisors`, security and performance): no new finding beyond the known ones.

- [ ] **Step 3: Commit**

```bash
git add DESIGN.md README.md CLAUDE.md docs
git commit -m "docs: shop browsing"
```

- [ ] **Step 4: Offer the sample data and the live check**

Tell the person the branch is ready and ask whether to (a) seed the sample listings so they can see the "ดูเพิ่ม" button on the live shop and contents pages, and (b) push. Do not push or seed without a clear yes; remind them to run `--remove --apply` when done and before any later `npm test`.
