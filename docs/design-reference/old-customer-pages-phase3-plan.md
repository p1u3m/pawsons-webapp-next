# Customer pages Phase 3: กระเบื้องเรียบแบบแท็บ 20 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ทำหน้าฝั่งลูกค้าให้เรียบตามแบบแท็บ 20 ในหน้า lab: หน้าแรกเป็นกระเบื้องแบนสีพาสเทล, ปุ่มหลักเป็นปุ่มเหลืองมีขอบ ledge อุ่นแบบเดียวทั้งเว็บ, ถอดแถบหยัก/ลายดูเดิลออก เหลือลายบ้านจุดเดียวต่อหน้าจอ

**Architecture:** ใช้ token ชุดใหม่ของเฟส 1 สร้างชิ้นส่วนใหม่ 2 อย่าง (`HomeTiles` หน้าแรก, `HouseTile` กระเบื้องของบ้าน) และ utility ใหม่ 1 ตัว (`pattern-tile`) แล้วค่อยๆ แทนของเก่า (`HouseBand`, `ExploreDestinations`, `signButton`, `DoodleLabel`, utilities `band*`/`doodle-*`) จนไม่เหลือผู้ใช้ จึงลบ และเพิ่มกฎ `retired-api` ในตัวตรวจ `check:design` กันไม่ให้กลับมา

**Tech Stack:** Next.js 16 (Server Components), Tailwind v4, GSAP (เฉพาะ `HeroChibis` เดิม), Playwright (Edge), `node:test`

**Spec:** [docs/superpowers/specs/2026-10-12-redesign-simple-clean-design.md](../specs/2026-10-12-redesign-simple-clean-design.md) (เฟส 3 และหัวข้อ "ทิศทางที่เลือกจากหน้า lab")

**Prerequisite:** เฟส 1 ([แผน](2026-10-12-design-system-phase1.md)) ต้องเสร็จและ merge แล้ว แผนนี้ใช้ชื่อ token หลังเฟส 1 (`bg-sun`, `text-sun-ink`, `--color-ledge-warm`, `bg-danger`, `text-body-sm`, `rounded-card`, `bg-forget|dandelion|lavender|clover`) และสคริปต์ `npm run check:design`, `npm run shoot`

## ขอบเขตของแผนนี้

**ทำ:** หน้าแรก, ปุ่มหลัก, `/characters`, `/houses`, `/houses/[house]`, `/contents` (ชั้นหนังสือ), `profile-ui.ts`, ลบของเก่า, อัปเดตเอกสาร, ลบหน้า lab
**ไม่ทำ (แผนแยก):** `/admin` (เฟส 2), ตรวจรวม Lighthouse เต็มรูปแบบ (เฟส 4)
**แตะเฉพาะปุ่ม/ token ผ่าน Task 1:** shop, quiz, results, share, room, coins, letters, error, not-found, account menu

**ตัดสินใจที่ต้องให้ผู้ใช้ยืนยันก่อนเริ่ม Task 2:** ในหน้า lab แท็บ 20 ช่องล่าง 4 ช่องเป็นบ้าน (Lavender, Clover, Forget-me-not, Dandelion) แต่หน้าแรกจริงมี 4 ปลายทาง (Characters, Four Houses, Little Stories, Bring a friend home) ซึ่งเป็นทางเข้า contents และ shop แผนนี้จึงใช้ **4 ปลายทางเดิม** ในช่องล่าง (โครงและสไตล์ตามแท็บ 20) ถ้าผู้ใช้อยากให้เป็นบ้านทั้ง 4 ให้แก้ข้อมูลใน `destinations` ของ Task 2 เท่านั้น

## Global Constraints

- Tailwind v4 เป็นระบบ styling เดียว; CSS ใหม่ทั้งหมดอยู่ใน `src/app/globals.css` เท่านั้น (ข้อความใน CLAUDE.md: "Do not add route CSS files or class-name CSS")
- ปุ่มหลักทั้งเว็บ = `pillButton()` (ปุ่มเหลืองมีขอบ ledge อุ่น) ห้ามมีปุ่มหลักแบบอื่น
- ลายดูเดิล: ได้จุดเดียวต่อหน้าจอ เฉพาะ (1) ช่องตัวละครในหน้าแรก (2) ภาพเหมือนในหัวหน้า house/ตัวละคร (`profilePortraitArt`) ห้ามในการ์ด สินค้า ตะกร้า ฟอร์ม และชั้นหนังสือ
- ความเข้มของลายใช้ `--pattern-opacity` (0.6) ตัวเดียว ห้ามแก้ต่อหน้า
- ไม่มีขอบคลื่น (wave) ที่ไหนในเว็บอีก
- การเคลื่อนไหว: เปลี่ยนสี/เงา/ยกเล็กน้อย 160ms ease-out เท่านั้น ห้ามหมุนหรือขยายตกแต่ง (มีเดียวคือ `HeroChibis` เดิม)
- ข้อความภาษาไทยเดิมไม่เปลี่ยน; หัวข้อหน้าแรก `A little place to be you.` ต้องคงอยู่ครบ (เทสต์เดิมอ้างอิง)
- ไม่มี em dash (`—`) ในข้อความที่ผู้ใช้เห็น
- URL, ข้อมูล, Server Actions ไม่เปลี่ยน
- ข้อความ commit ลงท้ายด้วย `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
- ตรวจก่อนจบแต่ละ task: `npm run typecheck` และ `npm run check:design`

## Review Focus

- `HeroChibis` (GSAP สลับตัวละครทุก 2.8 วินาที) ต้องยังทำงานและเก็บกวาดถูกหลังย้ายเข้าช่องใหม่ ไม่มี `pageerror` (เทสต์ใน Task 2)
- หน้าแรกที่ความกว้าง 360px ต้องไม่เลื่อนข้างได้ (`scrollWidth <= innerWidth`) (เทสต์ใน Task 2)
- ลิงก์ `#clover` ฯลฯ ในหน้า `/houses` ต้องยังเลื่อนไปถึงกระเบื้องของบ้านนั้น (เทสต์ใน Task 3)
- ปุ่มหลักต้องอ่านออก: ตัวหนังสือ `sun-ink` บนพื้น `sun` และไม่กลืนกับพื้นกระเบื้องที่เป็นสีเหลือง (`dandelion`) (ตรวจภาพใน Task 1, 2, 4)
- ชั้นหนังสือใน `/contents` ที่ว่าง (`EmptySlot`) ต้องยังเห็นกรอบบนพื้นสีใหม่ (ตรวจภาพใน Task 4)
- ภาพเหมือนใน `profilePortraitArt` ต้องยังมีลายบ้านและไม่เพี้ยนหลังเปลี่ยนตัวอักษรใน `profile-ui.ts` (ตรวจภาพใน Task 4)

## โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `src/components/pill-button.tsx` | ปุ่มหลักเหลือง (`primary`), ปุ่มรอง (`secondary`), ปุ่มครีมใหญ่ท้ายหน้า (`ledge`); ตัด `sign`, `gradient` |
| `src/components/home-tiles.tsx` (ใหม่) | หน้าแรกทั้งหมด: ช่องข้อความ, ช่องตัวละคร (มีลาย), 4 ช่องปลายทาง |
| `src/components/explore-destinations.tsx` | ลบ (ย้ายข้อมูลไป `home-tiles.tsx`) |
| `src/components/character-ui.tsx` | `HouseTile` แทน `HouseBand`; ลบ `DoodleLabel` |
| `src/components/paper-ui.tsx` | ลบ `signButton` |
| `src/components/stories-magazine.tsx` | ชั้นหนังสือเป็นกระเบื้องแบน |
| `src/components/profile-ui.ts` | แทน `text-[Npx]` ด้วย token |
| `src/app/globals.css` | เพิ่ม `pattern-tile`; ลบ `band*`, `doodle-*` |
| `scripts/lib/design-rules.mjs` | กฎ `retired-api` |
| `tests/app.spec.ts` | เทสต์หน้าแรก, ปุ่มหลัก, ลิงก์บ้าน |

---

### Task 0: ฐานก่อนเริ่ม

**Files:**
- Modify: `scripts/shoot.mjs` (รายการ routes)

- [ ] **Step 1: ยืนยันเฟส 1 เสร็จแล้ว**

Run: `npm run check:design && npm run test:scripts`
Expected: `check:design ok` และเทสต์ผ่านทั้งหมด ถ้าไม่ผ่าน หยุดและกลับไปทำเฟส 1 ให้เสร็จก่อน

- [ ] **Step 2: เพิ่มหน้าที่ต้องถ่ายภาพ**

ใน `scripts/shoot.mjs` เปลี่ยนบรรทัด `const routes = [...]` เป็น:

```js
const routes = [
  "/",
  "/characters",
  "/characters/infp",
  "/houses",
  "/houses/clover",
  "/contents",
  "/shop",
  "/quiz",
  "/letters",
];
```

- [ ] **Step 3: ถ่ายภาพก่อนแก้ และบันทึกคะแนนเดิม**

เปิดเซิร์ฟเวอร์ `npm run dev` ไว้ที่ :3000 แล้วรัน:

Run: `npm run shoot -- p3-before`
Expected: `shots saved in test-results/shots/p3-before` (18 ไฟล์)

Run: `npm run audit`
Expected: พิมพ์คะแนน performance/accessibility/best-practices/seo ให้จดตัวเลข accessibility และ performance ไว้เทียบใน Task 6

- [ ] **Step 4: Commit**

```bash
git add scripts/shoot.mjs
git commit -m "Shoot more pages for the Phase 3 before/after

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 1: ปุ่มหลักแบบเดียวทั้งเว็บ

**Files:**
- Modify: `src/components/pill-button.tsx:4-54`
- Modify: `src/components/paper-ui.tsx:8-13`
- Modify: `src/components/shop/shop-ui.tsx:2,11`
- Modify: `src/components/stories-magazine.tsx:6,210`
- Modify: `src/app/contents/page.tsx` (import `signButton`, บรรทัดที่ใช้ `className={signButton}`)
- Modify: `src/app/contents/[id]/page.tsx:4,113`
- Modify: `src/app/characters/page.tsx:89`, `src/app/letters/page.tsx:36`, `src/app/page.tsx:33`
- Modify: `src/components/room/room-scene.tsx:101`, `src/components/save-result-card.tsx:66`
- Test: `tests/app.spec.ts`

**Interfaces:**
- Produces: `pillButton(options?: { variant?: "primary" | "secondary" | "ledge"; size?: "md" | "sm" }): string` โดย `primary` คือปุ่มเหลือง (ค่าเริ่มต้น); ไม่มี `signButton`, ไม่มี `variant: "sign" | "gradient"`

- [ ] **Step 1: เขียนเทสต์ที่ล้มเหลว**

เพิ่มท้าย `tests/app.spec.ts`:

```ts
test("the main call to action is the yellow pill with a warm ledge", async ({ page }) => {
  await page.goto("/");
  const cta = page.getByRole("link", { name: "Find your Pawson" });
  await expect(cta).toHaveAttribute("href", "/quiz");
  await expect(cta).toHaveCSS("background-color", "rgb(255, 223, 66)");
  await expect(cta).toHaveCSS("border-radius", "9999px");
});
```

- [ ] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test -g "main call to action" --reporter=line`
Expected: FAIL (ปุ่มปัจจุบันเป็นภาพคลื่น พื้นหลังโปร่งใส ไม่ใช่ `rgb(255, 223, 66)`)

- [ ] **Step 3: เขียนปุ่มใหม่**

ใน `src/components/pill-button.tsx` แทนบรรทัด 4 ถึง 54 (ตั้งแต่ `const base =` ถึงสิ้นสุดฟังก์ชัน `pillButton`) ด้วย:

```tsx
const base =
  "group/pill inline-flex items-center justify-center gap-3 whitespace-nowrap tiny:whitespace-normal";

const sizes = {
  md: "min-h-12 px-[22px] py-2.5 text-body tiny:px-3.5 tiny:text-body-sm",
  sm: "min-h-12 px-[18px] py-2 text-body-sm",
};

const tones = {
  /** The one main action: yellow pill on a warm ledge. */
  primary:
    "press border-transparent bg-sun text-sun-ink [--depth:3px] [--ledge:var(--color-ledge-warm)]",
  secondary:
    "press border-ink/10 bg-cream text-ink hover:border-ink/18 [&_[data-slot=disc]]:bg-ink/5 hover:[&_[data-slot=disc]]:bg-ink/8",
};

/** Cream pill standing on a solid ledge (footer). */
const ledge =
  "press-card min-h-14 gap-3.5 rounded-card bg-cream py-2.5 pr-[25px] pl-6 text-body-lg font-bold text-navy [&_[data-slot=disc]]:size-[31px] [&_[data-slot=disc]]:bg-navy [&_[data-slot=disc]]:text-body [&_[data-slot=disc]]:text-cream";

type PillOptions = {
  variant?: keyof typeof tones | "ledge";
  size?: keyof typeof sizes;
};

/**
 * Pawsons pill button classes, for <Link>, <a> and <button> alike:
 *   <Link className={pillButton()} href="/quiz">Start <IconDisc>↗</IconDisc></Link>
 */
export function pillButton({
  variant = "primary",
  size = "md",
}: PillOptions = {}) {
  if (variant === "ledge") return cn(base, ledge);
  return cn(
    base,
    "rounded-full border font-semibold",
    sizes[size],
    tones[variant],
  );
}
```

- [ ] **Step 4: เปลี่ยนผู้เรียกที่ใช้ `sign` และ `gradient`**

แก้ทีละไฟล์ (ตรงตามนี้):

| ไฟล์ | เดิม | ใหม่ |
| --- | --- | --- |
| `src/app/page.tsx:33` | `cn(pillButton({ variant: "sign" }), "mt-6")` | `cn(pillButton(), "mt-6")` |
| `src/app/characters/page.tsx:89` | `cn(pillButton({ variant: "sign" }), "mt-6")` | `cn(pillButton(), "mt-6")` |
| `src/app/letters/page.tsx:36` | `pillButton({ variant: "sign" })` | `pillButton()` |
| `src/components/room/room-scene.tsx:101` | `pillButton({ variant: "gradient", size: "sm" })` | `pillButton({ size: "sm" })` |
| `src/components/save-result-card.tsx:66` | `pillButton({ variant: "gradient" })` | `pillButton({ variant: "secondary" })` |

(บรรทัด 66 ของ `save-result-card.tsx` อยู่ติดกับปุ่มหลักที่บรรทัด 78 จึงใช้ปุ่มรอง เพื่อไม่ให้มีปุ่มเหลืองสองปุ่มในการ์ดเดียว)

- [ ] **Step 5: แทน `signButton` ด้วย `pillButton()`**

`src/components/paper-ui.tsx`: ลบบรรทัด 11 ถึง 13 (คอมเมนต์ `/** Yellow sign button ... */` และ `export const signButton = ...`) และแก้คอมเมนต์ส่วนหัวบรรทัด 8-9 เป็น:

```tsx
// Shared pieces of the paper look used by /contents and /shop: cream cards
// on solid ledges and round ink-blue buttons.
```

แก้ผู้ใช้ `signButton` (เพิ่ม `import { pillButton } from "@/components/pill-button";` ในไฟล์ที่ยังไม่มี):

| ไฟล์ | เดิม | ใหม่ |
| --- | --- | --- |
| `src/components/shop/shop-ui.tsx:2` | `import { signButton } from "@/components/paper-ui";` | `import { pillButton } from "@/components/pill-button";` |
| `src/components/shop/shop-ui.tsx:11` | `export const shopButton = cn(signButton, "px-7");` | `export const shopButton = cn(pillButton(), "px-7");` |
| `src/components/stories-magazine.tsx:6` | `import { signButton } from "@/components/paper-ui";` | `import { pillButton } from "@/components/pill-button";` |
| `src/components/stories-magazine.tsx:210` | `<Link className={signButton} href="/contents?view=all">` | `<Link className={pillButton()} href="/contents?view=all">` |
| `src/app/contents/[id]/page.tsx:4` | `import { BackButton, Dot, FriendLink, signButton } from "@/components/paper-ui";` | `import { BackButton, Dot, FriendLink } from "@/components/paper-ui";` และเพิ่ม `import { pillButton } from "@/components/pill-button";` |
| `src/app/contents/[id]/page.tsx:113` | `cn(signButton, "max-md:flex-1")` | `cn(pillButton(), "max-md:flex-1")` |
| `src/app/contents/page.tsx` | ในบล็อก import จาก `@/components/paper-ui` ลบบรรทัด `signButton,` (บรรทัด 24) | เพิ่ม `import { pillButton } from "@/components/pill-button";` ถ้ายังไม่มี |
| `src/app/contents/page.tsx:314` | `<Link className={signButton} href="/contents">` | `<Link className={pillButton()} href="/contents">` |

- [ ] **Step 6: ตรวจว่าไม่เหลือผู้ใช้เก่า**

Run: `grep -rnE "signButton|variant: \"(sign|gradient)\"" src`
Expected: ไม่มีผลลัพธ์

Run: `npm run typecheck`
Expected: ผ่าน

- [ ] **Step 7: รันเทสต์ให้ผ่าน**

Run: `npx playwright test -g "main call to action" --reporter=line`
Expected: PASS

Run: `npm test`
Expected: เทสต์เดิมทั้งหมดผ่าน (เทสต์ใช้ role และชื่อ ไม่อ้างอิง class) ถ้ามีล้ม ให้รายงานข้อความตามจริง

- [ ] **Step 8: ตรวจภาพ**

Run: `npm run shoot -- p3-buttons`
เปิด `home-m375.png`, `shop-m375.png`, `contents-m375.png`, `quiz-m375.png` เทียบกับ `p3-before/` ตรวจว่าปุ่มหลักเป็นเหลืองมีเงาอุ่นใต้ ตัวหนังสืออ่านออก ไม่ล้นกรอบที่ 375px

- [ ] **Step 9: Commit**

```bash
git add src tests/app.spec.ts
git commit -m "One main button: yellow pill on a warm ledge

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 2: หน้าแรกเป็นกระเบื้อง (HomeTiles)

**Files:**
- Modify: `src/app/globals.css` (เพิ่ม `pattern-tile` ต่อจากบล็อก `@utility band-wave-bottom`)
- Create: `src/components/home-tiles.tsx`
- Modify: `src/app/page.tsx` (เขียนใหม่ทั้งไฟล์)
- Delete: `src/components/explore-destinations.tsx`
- Test: `tests/app.spec.ts`

**Interfaces:**
- Consumes: `pillButton()` (Task 1); `houseVars(house)` จาก `character-ui.tsx` (ตั้ง `--band`, `--pattern`); `HeroChibis({ characters, className })`
- Produces: `HomeTiles()` (Server Component, ไม่มี props); utility `pattern-tile` (ต้องตั้ง `--band` และ `--pattern` บนองค์ประกอบ)

- [ ] **Step 1: เขียนเทสต์**

เพิ่มท้าย `tests/app.spec.ts`:

```ts
test("home: intro, one main action, four destinations, no sideways scroll", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A little place to be you." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Find your Pawson" })).toHaveCount(1);
  const nav = page.getByRole("navigation", { name: "สำรวจหน้าอื่นใน Pawsons" });
  for (const href of ["/characters", "/houses", "/contents", "/shop"]) {
    await expect(nav.locator(`a[href="${href}"]`)).toBeVisible();
  }
  await page.waitForTimeout(3500); // one HeroChibis swap
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
```

- [ ] **Step 2: รันเทสต์กับหน้าเก่า (ต้องผ่านอยู่แล้ว เป็นตัวกันถอยหลัง)**

Run: `npx playwright test -g "home: intro" --reporter=line`
Expected: PASS (หน้าเก่ามีหัวข้อ ลิงก์ และ nav เดียวกัน) ถ้า FAIL ที่ overflow ให้บันทึกไว้ว่าหน้าเดิมก็เลื่อนข้างอยู่ ห้ามแก้เทสต์ให้ผ่าน

- [ ] **Step 3: เพิ่ม utility `pattern-tile`**

ใน `src/app/globals.css` ต่อท้ายบล็อก `@utility band-wave-bottom { ... }` เพิ่ม:

```css
/* One house pattern on a flat tile. Set --band (colour) and --pattern
   (url(...)) on the element, as houseVars() does. The tile is veiled by
   (1 - --pattern-opacity), so --pattern-opacity stays the one strength
   token. At most one tile per screen. */
@utility pattern-tile {
  background:
    linear-gradient(
      color-mix(in srgb, var(--band) calc(100% - var(--pattern-opacity) * 100%), transparent) 0 0
    ),
    var(--band) var(--pattern) 0 0 / 756px 504px repeat;
}
```

- [ ] **Step 4: เขียน `HomeTiles`**

สร้าง `src/components/home-tiles.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { HeartIcon } from "@phosphor-icons/react/dist/ssr";
import { houseVars } from "@/components/character-ui";
import { HeroChibis } from "@/components/hero-chibis";
import { pillButton } from "@/components/pill-button";
import { characters, getCharacter, houses, houseSigilSrc } from "@/lib/data";
import { cn } from "@/lib/utils";

const art = (type: string) => getCharacter(type)!.image;

// Art row of each destination tile.
const artBox = "relative flex h-24 items-center justify-center";

const destinations = [
  {
    href: "/characters",
    title: "Characters",
    desc: `ทำความรู้จักเพื่อนทั้ง ${characters.length} ตัว`,
    tone: "bg-lavender",
    art: (
      <span className={cn(artBox, "grid grid-cols-[repeat(2,44px)] content-center gap-1.5")}>
        {["INTJ", "ENFP", "ISFJ", "ESTP"].map((type) => (
          <Image
            key={type}
            src={`/characters/faces/${type}.png`}
            alt=""
            width={81}
            height={62}
            className="w-11 rounded-tile"
          />
        ))}
      </span>
    ),
  },
  {
    href: "/houses",
    title: "Four Houses",
    desc: `บ้าน ${houses.length} หลัง ตามนิสัยที่ใกล้กัน`,
    tone: "bg-clover",
    art: (
      <span className={artBox}>
        {houses.map((house) => (
          <Image
            key={house.id}
            src={houseSigilSrc(house)}
            alt=""
            width={80}
            height={80}
            className="-mx-[5px] w-[52px] max-[33.75rem]:w-11"
          />
        ))}
      </span>
    ),
  },
  {
    href: "/contents",
    title: "Little Stories",
    desc: "เรื่องเล็ก ๆ จากบ้านของเพื่อน ๆ",
    tone: "bg-forget",
    art: (
      <span className={cn(artBox, "w-[110px]")}>
        <Image src={art("INFP")} alt="" width={72} height={60} className="w-16" />
      </span>
    ),
  },
  {
    href: "/shop",
    title: "Bring a friend home",
    desc: "ตุ๊กตาและของน่ารักจากเพื่อน ๆ",
    tone: "bg-dandelion",
    art: (
      <span className={artBox}>
        <Image src={art("ESFP")} alt="" width={88} height={74} className="w-[84px]" />
        <span className="absolute top-1.5 -right-2.5 grid size-[30px] place-items-center rounded-full bg-danger text-cream">
          <HeartIcon size={14} weight="fill" />
        </span>
      </span>
    ),
  },
];

// A destination tile: flat house colour, rises on hover like every card.
const destination =
  "group flex flex-col items-center gap-3 rounded-card-sm px-4 pt-[22px] pb-5 text-center text-ink press-card [--depth:3px] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink max-[33.75rem]:px-2.5 max-[33.75rem]:pt-[18px] max-[33.75rem]:pb-4";

/** The home page: a text tile, one character tile with the clover pattern, four ways in. */
export function HomeTiles() {
  return (
    <div className="wrap grid gap-3 pt-6 pb-16 md:gap-4 md:pt-10 md:pb-24">
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        <section
          className="grid content-center justify-items-start gap-4 rounded-card bg-cream p-6 shadow-ledge md:p-12"
          aria-labelledby="home-title"
        >
          <h1
            id="home-title"
            className="text-[clamp(30px,8vw,38px)] leading-[1.1] tracking-[-0.025em] text-balance md:text-[clamp(44px,5vw,64px)]"
          >
            A little place
            <br />
            <span className="inline-block pb-[0.08em] leading-[1.15] whitespace-nowrap text-green">
              to be you.
            </span>
          </h1>
          <p className="max-w-[34ch] text-body leading-[1.85] text-ink-soft text-pretty md:text-body">
            พักเรื่องวุ่นวายไว้สักครู่ แล้วให้เวลากับตัวเอง
            <br />
            ค่อย ๆ รู้จักตัวเอง ผ่านเพื่อนตัวน้อยในโลกของ Pawsons
          </p>
          <Link href="/quiz" className={pillButton()}>
            Find your Pawson
          </Link>
        </section>
        <div
          className="pattern-tile grid min-h-[260px] place-items-center rounded-card px-4 py-8"
          style={houseVars(houses[1])}
        >
          <HeroChibis characters={characters} className="w-full max-w-[420px]" />
        </div>
      </div>
      <nav
        className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
        aria-label="สำรวจหน้าอื่นใน Pawsons"
      >
        {destinations.map((item) => (
          <Link href={item.href} className={cn(destination, item.tone)} key={item.href}>
            <span aria-hidden="true">{item.art}</span>
            <span className="flex flex-col items-center gap-1">
              <span className="text-body leading-[1.25] font-bold tracking-[-0.3px] max-[33.75rem]:text-body-sm">
                {item.title}
              </span>
              <span className="text-body-sm leading-[1.5] text-ink-muted">
                {item.desc}
              </span>
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
```

หมายเหตุ: `houses[1]` คือ Clover (ลำดับใน `src/lib/data.ts`: Lavender, Clover, Forget-me-not, Dandelion) ซึ่งตรงกับแท็บ 20

- [ ] **Step 5: เปลี่ยนหน้าแรก และลบไฟล์เก่า**

เขียน `src/app/page.tsx` ใหม่ทั้งไฟล์:

```tsx
import { HomeTiles } from "@/components/home-tiles";

export default function Home() {
  return <HomeTiles />;
}
```

Run: `grep -rn "explore-destinations\|ExploreDestinations" src`
Expected: ไม่มีผลลัพธ์ที่เหลือนอกจากไฟล์ `src/components/explore-destinations.tsx` เอง

Run: `git rm src/components/explore-destinations.tsx`

- [ ] **Step 6: ตรวจ**

Run: `npm run typecheck && npm run check:design`
Expected: ผ่านทั้งคู่

Run: `npx playwright test -g "home: intro|main call to action|mobile navigation" --reporter=line`
Expected: PASS ทั้งหมด

- [ ] **Step 7: ตรวจภาพ**

Run: `npm run shoot -- p3-home`
เปิด `home-m375.png` และ `home-d1280.png` เทียบกับ `p3-before/` ตรวจ: (1) ช่องตัวละครมีลายบ้าน Clover อ่อนๆ และ `HeroChibis` ทั้ง 4 ตัวไม่ถูกตัด, (2) ถ้า chibi ทั้งแถวสูงเกินช่อง ให้ลด `max-w-[420px]` เป็น `max-w-[340px]`, (3) ช่องปลายทาง 4 ช่องเรียง 2x2 บนมือถือและแถวเดียวบนเดสก์ท็อป, (4) ไม่มีขอบคลื่นเหลืออยู่

- [ ] **Step 8: Commit**

```bash
git add src tests/app.spec.ts
git commit -m "Home page as flat tiles with one pattern tile

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 3: `/characters`, `/houses`, `/houses/[house]` เป็นกระเบื้องแบน

**Files:**
- Modify: `src/components/character-ui.tsx:42-57` (`HouseBand` เป็น `HouseTile`)
- Modify: `src/app/characters/page.tsx:3-13,25-68`
- Modify: `src/app/houses/page.tsx:4,59-138`
- Modify: `src/app/houses/house-ui.tsx:3,9-11,24-31,60-95`
- Modify: `src/app/houses/[house]/house-detail.tsx:7,148-215`
- Test: `tests/app.spec.ts`

**Interfaces:**
- Produces: `HouseTile(props: ComponentProps<"section">)` ต้องอยู่ภายใต้ `style={houseVars(house)}` (ใช้ `--band`) เป็น `wrap` + `rounded-card` + `bg-(--band)`; `HouseCrest` เป็นวงกลมครีม (ไม่มีบล็อบ)

- [ ] **Step 1: เขียนเทสต์ลิงก์บ้านที่เลื่อนไปถึงกระเบื้อง**

เพิ่มท้าย `tests/app.spec.ts`:

```ts
test("houses page: each house link reaches its own tile", async ({ page }) => {
  await page.goto("/houses");
  for (const id of ["lavender", "clover", "forget-me-not", "dandelion"]) {
    const tile = page.locator(`section#${id}`);
    await expect(tile).toHaveCount(1);
    await expect(tile).toHaveCSS("border-radius", "28px");
  }
});
```

- [ ] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test -g "houses page: each house" --reporter=line`
Expected: FAIL (ตอนนี้ section ของบ้านเป็นแถบเต็มความกว้าง ไม่มี `border-radius: 28px`)

- [ ] **Step 3: เขียน `HouseTile` แทน `HouseBand`**

ใน `src/components/character-ui.tsx` แทนบรรทัด 42 ถึง 57 (คอมเมนต์ `/** Wavy doodle band ... */` และฟังก์ชัน `HouseBand`) ด้วย:

```tsx
/**
 * One house on a flat tinted tile (houseVars sets --band). It is a page
 * column of its own, so do not wrap it in `wrap`. Space tiles with `mt-4`.
 */
export function HouseTile({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("wrap rounded-card bg-(--band) p-5 md:p-9", className)}
      {...props}
    />
  );
}
```

และแก้คอมเมนต์ของ `houseVars` (บรรทัด 32) เป็น `/** Colour, doodle tile and accents of one house, as CSS variables for HouseTile, pattern-tile and friends. */`

- [ ] **Step 4: `/characters`**

ใน `src/app/characters/page.tsx` เปลี่ยน import `HouseBand,` เป็น `HouseTile,` (บรรทัด 8) แล้วแทนบรรทัด 25 ถึง 68 (ตั้งแต่ `<div className="focus-ink ...">` ถึง `</HouseBand>` ปิดของ `.map`) ด้วย:

```tsx
    <div className="focus-ink overflow-x-clip pt-2 [--focus-offset:5px] [--focus-ring:var(--color-green)] md:pt-6">
      <h1 className="sr-only">
        เพื่อนทั้ง {characters.length} ตัวในโลกของ Pawsons
      </h1>
      {houses.map((house) => (
        <HouseTile
          key={house.id}
          style={houseVars(house)}
          className="mt-4 [--focus-ring:var(--house-ink)]"
          aria-labelledby={`house-${house.id}`}
        >
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3 md:mb-7">
            <h2
              id={`house-${house.id}`}
              className="flex min-w-0 items-center gap-2 text-title leading-[1.4] tracking-[-0.015em] text-(--house-ink) md:gap-3 md:text-title tiny:text-title"
            >
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={48}
                height={48}
                className="size-9 shrink-0 object-contain md:size-11"
              />
              <span lang="en">{house.name}</span>
            </h2>
            <ChipLink
              href={`/houses/${house.id}`}
              className="h-auto min-h-11 text-body-sm"
            >
              รู้จักบ้านนี้
              <ArrowUpRightIcon size={14} aria-hidden="true" />
            </ChipLink>
          </header>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4 md:gap-5">
            {characters
              .filter((character) => character.house.id === house.id)
              .map((character) => (
                <CharacterTile key={character.type} character={character} />
              ))}
          </div>
        </HouseTile>
      ))}
```

(ส่วน `<section ... aria-labelledby="invitation-title">` ด้านล่างคงเดิม ปุ่ม "ค้นหาเพื่อนของคุณ" เป็นปุ่มเหลืองแล้วจาก Task 1)

- [ ] **Step 5: `/houses` และ crest**

`src/app/houses/page.tsx`: บรรทัด 4 เปลี่ยน `HouseBand` เป็น `HouseTile` แล้วแทนบรรทัด 59 ถึง 138 (ตั้งแต่ `{houses.map((house, index) => {` ถึง `})}` ท้ายแมป) ด้วย:

```tsx
      {houses.map((house, index) => {
        const members = characters.filter(
          (character) => character.house.id === house.id,
        );
        return (
          <HouseTile
            key={house.id}
            id={house.id}
            style={houseVars(house)}
            className="mt-4 scroll-mt-20 [--focus-ring:var(--house-ink)] md:p-12"
            aria-labelledby={`house-${house.id}`}
          >
            <div
              className="group grid justify-items-center gap-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-14 md:data-flip:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
              data-flip={index % 2 === 1 || undefined}
            >
              <HouseCrest
                house={house}
                priority={index === 0}
                className="w-[200px] md:w-[min(100%,300px)] md:group-data-flip:order-2"
              />
              <div className="w-full max-w-[520px] text-center md:justify-self-stretch md:text-left">
                <header>
                  <h2
                    id={`house-${house.id}`}
                    className="text-[clamp(28px,8vw,34px)] leading-[1.25] tracking-[-0.02em] text-balance text-(--house-ink) md:text-[clamp(34px,4vw,44px)]"
                    lang="en"
                  >
                    {house.name}
                  </h2>
                  <p className="mt-2 text-body leading-[1.6] text-(--house-ink)">{house.thai}</p>
                  <p
                    className="mt-2 text-caption leading-[1.5] text-(--house-ink)"
                    lang="en"
                  >
                    {house.groupTitle}
                  </p>
                </header>
                <p
                  className="mt-6 text-lead leading-[1.6] text-balance text-(--house-ink)"
                  lang="en"
                >
                  “{house.motto}”
                </p>
                <p className="mx-auto mt-3 max-w-[42ch] text-body leading-[1.8] text-(--house-ink) md:mx-0">{house.description}</p>
                <ChipLink
                  href={`/houses/${house.id}`}
                  className="mt-6 h-auto min-h-11 px-4 py-2.5 text-center whitespace-normal"
                >
                  รู้จักบ้าน {house.name}
                  <ArrowUpRightIcon size={16} aria-hidden="true" />
                </ChipLink>
                <ul
                  className="mx-auto mt-7 grid max-w-[360px] grid-cols-4 gap-2 md:ml-0"
                  aria-label={`สมาชิกบ้าน ${house.name}`}
                >
                  {members.map((character) => (
                    <li key={character.type}>
                      <Link
                        href={`/characters/${character.type.toLowerCase()}`}
                        className="group/member flex min-h-20 min-w-0 flex-col items-center justify-center gap-2 rounded-tile p-1 text-body-sm leading-[1.4] text-(--house-ink)"
                      >
                        <Image
                          src={`/characters/faces/${character.type}.png`}
                          alt=""
                          width={162}
                          height={124}
                          sizes="(max-width: 767px) 18vw, 76px"
                          className="h-auto w-full max-w-[76px] rounded-tile group-hover/member:-translate-y-0.5"
                        />
                        <span className="[overflow-wrap:anywhere]">{character.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </HouseTile>
        );
      })}
```

(ผมเปลี่ยน `text-body-lg`→`text-body` และ `text-small`→`text-body-sm` ให้ตรงสเกลหลังเฟส 1 ไม่มีผลอื่น) ส่วนหัวหน้าที่อยู่ด้านบนของไฟล์เดียวกัน (`<section className="wrap max-w-[720px] pt-10 pb-3 ...">` ที่มีตัวเลือกบ้าน) คงเดิม

`src/app/houses/house-ui.tsx`: แทน `HouseCrest` (บรรทัด 13 ถึง 42) ด้วย:

```tsx
/** House crest on a cream disc. */
export function HouseCrest({
  house,
  priority,
  className,
}: {
  house: House;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      data-crest
      className={cn(
        "grid aspect-square place-items-center rounded-full bg-cream",
        className,
      )}
      aria-hidden="true"
    >
      <Image
        src={crestSrc(house)}
        alt=""
        width={320}
        height={320}
        priority={priority}
        className="h-[78%] w-auto"
      />
    </div>
  );
}
```

ตรวจผู้ใช้ `HouseIntro` และ `bandHalo`:

Run: `grep -rn "HouseIntro\|bandHalo" src`
Expected: ถ้าไม่มีผู้ใช้นอกจากไฟล์ `house-ui.tsx` เอง ให้ลบ `HouseIntro` (บรรทัด 44 ถึงท้ายไฟล์), `bandHalo` (บรรทัด 9 ถึง 11), และ `import { DoodleLabel }`, `import type { ReactNode }` ที่ไม่ใช้แล้ว ถ้ามีผู้ใช้ ให้แทน `<DoodleLabel className="...">{title}</DoodleLabel>` ด้วย `<span className="self-center md:self-start">{title}</span>`

- [ ] **Step 6: หน้าบ้าน `/houses/[house]`**

ใน `src/app/houses/[house]/house-detail.tsx`: บรรทัด 7 เปลี่ยน `HouseBand` เป็น `HouseTile` แล้วแก้บรรทัด 148 ถึง 215:
- บรรทัด 148 `<HouseBand className="mt-[60px] pt-9 pb-16 [--wave:44px] last:pb-16 max-md:mt-12 max-md:pt-6 max-md:pb-10 max-md:[--wave:28px]">` เปลี่ยนเป็น `<HouseTile className="mt-12 max-md:mt-8">`
- บรรทัด 149 ลบ `<div className="wrap">` และบรรทัด 214 ลบ `</div>` ที่ปิดของมัน (เหลือ `<section id="house-members" ...>` เป็นลูกตรงของ `HouseTile`)
- บรรทัด 215 `</HouseBand>` เปลี่ยนเป็น `</HouseTile>`

(ตัวแปร `--band` มาจาก `style={houseVars(house)}` ที่ `<article>` บรรทัด 47 อยู่แล้ว)

- [ ] **Step 7: ตรวจ**

Run: `grep -rn "HouseBand" src`
Expected: ไม่มีผลลัพธ์

Run: `npm run typecheck && npm run check:design`
Expected: ผ่านทั้งคู่ (`check:design` ยังไม่มีกฎ `retired-api` จนถึง Task 5)

Run: `npx playwright test -g "houses page: each house|mobile navigation" --reporter=line`
Expected: PASS

- [ ] **Step 8: ตรวจภาพ**

Run: `npm run shoot -- p3-houses`
เปิด `characters-m375.png`, `houses-m375.png`, `houses-clover-m375.png`, `houses-d1280.png` เทียบกับ `p3-before/` ตรวจ: (1) แต่ละบ้านเป็นกระเบื้องมนสีเดียว ไม่มีขอบคลื่น, (2) ตัวหนังสือสี `--house-ink` อ่านออกบนพื้นกระเบื้อง, (3) ลายบ้านเหลือเฉพาะภาพเหมือนใน `/houses/clover` (`profilePortraitArt`), (4) ช่องว่างระหว่างกระเบื้องเท่ากันทุกบ้าน

- [ ] **Step 9: Commit**

```bash
git add src tests/app.spec.ts
git commit -m "Flat house tiles on /characters, /houses and the house page

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 4: `/contents` ชั้นหนังสือ และ `profile-ui.ts`

**Files:**
- Modify: `src/components/stories-magazine.tsx:5,15-33,90-215`
- Modify: `src/app/contents/page.tsx` (ใช้ `storiesWave`)
- Modify: `src/components/character-ui.tsx` (ลบ `DoodleLabel`)
- Modify: `src/components/profile-ui.ts`
- Modify: `scripts/check-design.allow.json` (ลบรายการ `profile-ui.ts` `arbitrary-text-px`)

**Interfaces:**
- Produces: `sectionHead`, `sectionTitle`, `StoriesLink`, `MagazineSpread`, `MagazineBands` (ชื่อและ props เดิม); ลบ export `storiesWave`; ลบ `DoodleLabel`

- [ ] **Step 1: ชั้นหนังสือเป็นกระเบื้องแบน**

`src/components/stories-magazine.tsx`:
1. บรรทัด 5 เปลี่ยน `import { ChipLink, DoodleLabel } from "@/components/character-ui";` เป็น `import { ChipLink } from "@/components/character-ui";`
2. ลบบรรทัด 3 `import type { CSSProperties } from "react";` ถ้าไม่มีที่อื่นใช้ (ตรวจด้วย grep `CSSProperties` ในไฟล์)
3. แทนบรรทัด 15 ถึง 33 (คอมเมนต์ `// Band colours ...` จนถึง `export const storiesWave = ...`) ด้วย:

```tsx
// Tints for the shelves, in turn. Flat colour, no pattern.
const shelfTints = [
  "bg-forget",
  "bg-dandelion",
  "bg-lavender",
  "bg-clover",
] as const;
```

4. ในส่วนคอมเมนต์ของ `MagazineBands` (บรรทัด 90-91) เปลี่ยนเป็น `/** Default /contents view below the spread: one flat tile per shelf, then the houses. */`
5. แทนบรรทัด 119 ถึง 163 (ตั้งแต่ `{shelves.map(` ถึง `<div ... aria-hidden="true" />` ของคลื่นล่าง) ด้วย:

```tsx
      {shelves.map(({ category, posts: shelf }, i) => (
        <section
          key={category.slug}
          className={cn(
            "wrap mt-4 rounded-card p-5 md:p-9",
            shelfTints[i % shelfTints.length],
          )}
          aria-labelledby={`mag-${category.slug}-title`}
        >
          <div className={sectionHead}>
            <h2 id={`mag-${category.slug}-title`} className={sectionTitle}>
              {category.english?.trim() || category.slug.replace(/[-_]/g, " ")}
            </h2>
            <StoriesLink href={`/contents?category=${category.slug}`}>
              ดูทั้งหมด
              <ArrowRightIcon size={14} weight="bold" aria-hidden="true" />
            </StoriesLink>
          </div>
          <div className={postGrid}>
            {shelf.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {Array.from({ length: shelfSize - shelf.length }, (_, i) => (
              <EmptySlot key={`empty-${i}`} />
            ))}
          </div>
        </section>
      ))}
```

6. ในหัวข้อ "Explore by House" (เดิมบรรทัด 170) เปลี่ยน `<DoodleLabel>Explore by House</DoodleLabel>` เป็น `Explore by House` และเพิ่ม `mt-10` ที่ `<section className="wrap pt-2" ...>` เป็น `<section className="wrap mt-10 pt-2" ...>`
7. ตัวอักษรหลังเฟส 1: ตรวจ `text-small` ในไฟล์นี้ ต้องเป็น `text-body-sm` แล้ว (เฟส 1 แปลงให้) ถ้ายังเหลือให้แก้

`src/app/contents/page.tsx`: ลบ `storiesWave` ออกจาก import จาก `stories-magazine` และแทน

```tsx
        className={cn(
          "relative mt-6 pt-6",
          storiesWave,
          magazine ? "pb-[calc(var(--wave)+56px)]" : "pb-[120px]",
        )}
```

ด้วย

```tsx
        className="relative mt-6 pt-6 pb-8"
```

และลบคอมเมนต์ก่อนหน้านั้น (`{/* The first band (toolbar + spread) ... */}`) แทนด้วย `{/* Toolbar and the magazine spread, on the plain paper. */}` (ถ้า `cn` ไม่ถูกใช้ที่อื่นในไฟล์ ให้ลบ import `cn` ด้วย ตรวจด้วย `typecheck`)

- [ ] **Step 2: ลบ `DoodleLabel`**

Run: `grep -rn "DoodleLabel" src`
Expected: เหลือเฉพาะนิยามใน `src/components/character-ui.tsx` (ถ้ายังมีที่ใช้ ให้กลับไปแก้ Task 3 Step 5)
ลบฟังก์ชัน `DoodleLabel` และคอมเมนต์ `/** Section title on a soft paper blob. */` ออกจาก `character-ui.tsx`

- [ ] **Step 3: `profile-ui.ts` ใช้ token**

แก้ใน `src/components/profile-ui.ts` (ค่าที่ไม่อยู่ในสเกลปัดไปขนาดใกล้ที่สุด):

| ตัวแปร | เดิม | ใหม่ |
| --- | --- | --- |
| `profileRole` | `max-md:text-[22px]` | `max-md:text-title` |
| `profileKeyword` | `text-[13px]` | `text-body-sm` |
| `profileTaglineLead` | `text-[21px] ... max-md:text-[20px]` | `text-lead` (ลบ `max-md:text-[20px]`) |
| `profileTaglineBody` | `text-[14px]` | `text-body-sm` |
| `profilePrimary` | `text-[16px]` | `text-body` |

ลบรายการ `src/components/profile-ui.ts` ที่ `rule` เป็น `arbitrary-text-px` ออกจาก `scripts/check-design.allow.json`

- [ ] **Step 4: ตรวจ**

Run: `npm run typecheck && npm run check:design`
Expected: ผ่านทั้งคู่

Run: `npm test`
Expected: เทสต์ทั้งหมดผ่าน (เทสต์เดิมเกี่ยวกับ filtering ใน `/contents` ต้องยังผ่าน)

- [ ] **Step 5: ตรวจภาพ**

Run: `npm run shoot -- p3-contents`
เปิด `contents-m375.png`, `contents-d1280.png`, `characters-infp-m375.png`, `houses-clover-m375.png` เทียบ `p3-before/` ตรวจ: (1) ชั้นหนังสือเป็นกระเบื้องมนสีอ่อนเรียงกัน ไม่มีคลื่น/ลาย, (2) ช่องว่าง `EmptySlot` ยังมองเห็นกรอบ (ถ้ากลืนกับพื้น ให้เพิ่ม `bg-cream/60` ที่ `EmptySlot` ใน `src/components/post-card.tsx` แล้วบันทึกเหตุผลในข้อความ commit), (3) หน้าตัวละคร/บ้านที่แก้ตัวอักษร ยังอ่านสมดุล: คำคมนำที่เล็กลงจาก 21px เป็น 18px ควรดูยังเด่นกว่าเนื้อหา ถ้าไม่ ให้ใช้ `text-title` แทนเฉพาะ `profileTaglineLead`

- [ ] **Step 6: Commit**

```bash
git add src scripts/check-design.allow.json
git commit -m "Flat shelves on /contents, tokens in profile-ui, drop DoodleLabel

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 5: ถอดของเก่า, กฎกันกลับมา, เอกสาร, ลบหน้า lab

**Files:**
- Modify: `src/app/globals.css` (ลบ utilities `band`, `band-wave-top`, `band-pattern`, `band-wave-bottom`, `doodle-bg`, `doodle-2`, `doodle-3`)
- Delete: `public/home-wave-mask.svg`, `public/doodle-blob-1.svg`, `public/doodle-blob-2.svg`, `public/doodle-blob-3.svg`, `public/pawson-button-art.svg`, `public/pawson-wave-tile.svg`, `public/design-lab/`
- Modify: `scripts/lib/design-rules.mjs`, `scripts/design-rules.test.mjs`
- Modify: `DESIGN.md`, `CLAUDE.md`

**Interfaces:**
- Consumes: ไม่มีผู้ใช้เหลือของ `HouseBand`, `DoodleLabel`, `signButton`, `ExploreDestinations`, `band*`, `doodle-*` (ตรวจใน Step 1)
- Produces: กฎ `retired-api` ใน `findViolations`

- [ ] **Step 1: ยืนยันว่าไม่มีผู้ใช้เหลือ**

Run: `grep -rnE "band-wave-top|band-pattern|band-wave-bottom|doodle-bg|doodle-2|doodle-3|HouseBand|DoodleLabel|signButton|ExploreDestinations|home-wave-mask|doodle-blob|pawson-button-art|pawson-wave-tile" src scripts tests --include=*.ts --include=*.tsx --include=*.mjs --include=*.css`
Expected: เหลือเฉพาะนิยามใน `src/app/globals.css` และการอ้างถึงในไฟล์ `scripts/design-rules.*` ที่จะเพิ่มในขั้นถัดไป (ยังไม่มี) ถ้ามีไฟล์อื่นเหลือ กลับไปแก้ task ก่อนหน้าให้ครบ

- [ ] **Step 2: เขียนเทสต์กฎ `retired-api` (ล้มเหลวก่อน)**

เพิ่มใน `scripts/design-rules.test.mjs`:

```js
test("flags retired decoration and button APIs", () => {
  assert.deepEqual(rules('<section className="band band-wave-top band-pattern">'), [
    "retired-api",
    "retired-api",
  ]);
  assert.deepEqual(rules('<i className="doodle-bg doodle-2">'), ["retired-api", "retired-api"]);
  assert.deepEqual(rules("import { signButton } from './paper-ui'"), ["retired-api"]);
  assert.deepEqual(rules('pillButton({ variant: "sign" })'), ["retired-api"]);
  assert.deepEqual(rules("<HouseBand><DoodleLabel>x</DoodleLabel></HouseBand>"), [
    "retired-api",
    "retired-api",
    "retired-api",
    "retired-api",
  ]);
  assert.deepEqual(rules('<i className="bg-(--band) pattern-tile">'), []);
});
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: FAIL (ยังไม่มีกฎ)

- [ ] **Step 3: เพิ่มกฎ**

ใน `scripts/lib/design-rules.mjs` ในฟังก์ชัน `buildRules()` ก่อน `return rules;` เพิ่ม:

```js
  // Decoration and button APIs removed in Phase 3. Do not bring them back.
  const retired = [
    "band-wave-top",
    "band-pattern",
    "band-wave-bottom",
    "doodle-bg",
    "doodle-2",
    "doodle-3",
    "signButton",
    "HouseBand",
    "DoodleLabel",
    "ExploreDestinations",
  ];
  rules.push({
    id: "retired-api",
    re: new RegExp(
      `(?<![\\w-])(?:${alt(retired)})(?![\\w-])|variant:\\s*"(?:sign|gradient)"`,
      "g",
    ),
  });
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: PASS

- [ ] **Step 4: ลบ utilities และไฟล์เก่า**

ใน `src/app/globals.css` ลบคอมเมนต์บล็อก `/* Doodle bands: ... */` และ utilities `band`, `band-wave-top`, `band-pattern`, `band-wave-bottom`, ลบคอมเมนต์บล็อก `/* Doodle background: ... */` และ utilities `doodle-bg`, `doodle-2`, `doodle-3` (เหลือ `pattern-tile` ที่เพิ่มใน Task 2, `focus-ink`, `press`, `press-card`, `page-top`, `wrap`) ปรับคอมเมนต์ของ `--pattern-opacity` ใน `:root` เป็น:

```css
  /* Strength of the one house pattern (public/patterns/) on a pattern-tile. */
```

Run:
```bash
git rm public/home-wave-mask.svg public/doodle-blob-1.svg public/doodle-blob-2.svg public/doodle-blob-3.svg public/pawson-button-art.svg public/pawson-wave-tile.svg
```
Expected: ลบ 6 ไฟล์ (ถ้า `git rm` แจ้งว่าไฟล์ใดไม่ได้ติดตามหรือถูกแก้ ให้หยุดและรายงาน ไม่บังคับลบ)

Run: `rm -r public/design-lab`
(หน้า lab ไม่ได้ติดตามใน git จึงลบด้วย `rm` และตามสเปกลบได้หลังเฟส 3 เสร็จ ตรวจว่าผู้ใช้เลือกแบบเสร็จแล้วก่อนรันคำสั่งนี้)

- [ ] **Step 5: อัปเดตเอกสาร**

`DESIGN.md`:
- แทนหัวข้อ "Buttons" ย่อหน้าแรกถึงบรรทัด components ด้วย: "ปุ่มหลักมีแบบเดียว `pillButton()` คือปุ่มเหลือง (`bg-sun text-sun-ink`) บน ledge อุ่น (`--color-ledge-warm`, `--depth:3px`) ปุ่มรองคือ `pillButton({ variant: "secondary" })` (ครีม) และ `variant: "ledge"` (ปุ่มครีมใหญ่ท้ายหน้า) ทุกปุ่มใช้ `press` (ledge ยกขึ้นเมื่อ hover/focus และยุบเมื่อกด) ปุ่มโปร่งหน้าตัวละคร ชิป และแท็บใช้ `ChipLink`/สี เท่านั้น ห้ามปุ่มหลักแบบอื่น"
- แทนหัวข้อ "Patterns and bands" ทั้งหัวข้อด้วย: "## Pattern\n\nลายดูเดิลของบ้าน (`public/patterns/house-*.svg`) ใช้ได้จุดเดียวต่อหน้าจอ ที่ช่องตัวละครในหน้าแรกผ่าน utility `pattern-tile` (ตั้ง `--band` และ `--pattern` ด้วย `houseVars()`) และที่ภาพเหมือนในหัวหน้า house/ตัวละคร (`profilePortraitArt`) ความเข้มคือ `--pattern-opacity` ตัวเดียว ห้ามใช้ลายในการ์ด สินค้า ตะกร้า ฟอร์ม ชั้นหนังสือ ไม่มีขอบคลื่นในเว็บ ส่วนบ้านและชั้นหนังสือเป็นกระเบื้องมนสีเรียบ (`HouseTile`, `bg-forget|dandelion|lavender|clover`)"
- ในหัวข้อ Layout เพิ่มบรรทัด: "- หน้าแรกคือ `HomeTiles`: ช่องข้อความ ช่องตัวละคร (มีลาย) แล้ว 4 ช่องปลายทาง กระเบื้องเว้นช่อง `gap-3` (มือถือ) `gap-4` (เดสก์ท็อป)"

`CLAUDE.md`:
- แทน `(`wrap`, `band*`, `doodle-bg`, `focus-ink`)` เป็น `(`wrap`, `pattern-tile`, `focus-ink`)`
- ในบรรทัด "Reuse before writing" แทน `` `paper-ui.tsx` (`signButton`, `roundButton`, `FriendLink`, `Dot`, page hero) `` เป็น `` `paper-ui.tsx` (`roundButton`, `FriendLink`, `Dot`, page hero) `` และ `` `character-ui.tsx` (`HouseBand`, `houseVars`, `CharacterTile`, `ChipLink`, `DoodleLabel`, `HeroFriends`, `PageIntro`, `EmptyState`) `` เป็น `` `character-ui.tsx` (`HouseTile`, `houseVars`, `CharacterTile`, `ChipLink`, `HeroFriends`, `PageIntro`, `EmptyState`) `` และเพิ่ม `` `home-tiles.tsx` `` ท้ายรายการ
- แทนประโยค "Buttons share the `press` utility ..." ให้ขึ้นต้นด้วย: "Buttons share the `press` utility; the one main button is `pillButton()` (yellow pill on a warm ledge)." แล้วตามด้วยส่วนที่เหลือเดิม

- [ ] **Step 6: ตรวจ**

Run: `npm run test:scripts`
Expected: PASS ทั้งหมด

Run: `npm run check:design && npm run typecheck && npm run build`
Expected: `check:design ok`, typecheck ผ่าน, build สำเร็จ (build จะล้มถ้ายังมีที่อ้างถึงไฟล์ที่ลบหรือ utility ที่ลบ แก้ตามข้อความผิดพลาด)

- [ ] **Step 7: Commit**

```bash
git add -A src scripts DESIGN.md CLAUDE.md public
git commit -m "Remove bands, doodle blobs and sign buttons; add retired-api rule

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 6: ตรวจรวมเฟส 3

**Files:** ไม่แก้ไฟล์ (ถ้าพบปัญหา ให้แก้ใน task ที่เกี่ยวข้องแล้ว commit แยก)

- [ ] **Step 1: ตรวจโค้ดทั้งหมด**

Run: `npm run test:scripts && npm run check:design && npm run typecheck && npm run build`
Expected: ผ่านทั้งหมด

Run (เซิร์ฟเวอร์ :3000 เปิดอยู่): `npm test`
Expected: เทสต์ Playwright ทั้งหมดผ่าน รวม 3 เทสต์ใหม่ (main call to action, home: intro, houses page) ถ้ามีล้ม ให้รายงานข้อความตามจริงก่อนแก้

- [ ] **Step 2: ภาพสุดท้ายเทียบก่อนหลัง**

Run: `npm run shoot -- p3-after`
เปิดเทียบ `p3-before/` กับ `p3-after/` ทั้ง 18 ภาพ ตรวจตามรายการ: (1) ไม่มีขอบคลื่นและลายดูเดิลยกเว้นช่องตัวละครหน้าแรกกับภาพเหมือนในหน้าตัวละคร/บ้าน, (2) ปุ่มหลักเป็นเหลืองเหมือนกันทุกหน้า, (3) ไม่มีเลื่อนข้างที่ 375px, (4) ตัวหนังสืออ่านง่ายบนทุกกระเบื้อง

- [ ] **Step 3: คะแนน Lighthouse เทียบ Task 0**

Run: `npm run audit`
Expected: accessibility ไม่ต่ำกว่าค่าที่จดไว้ใน Task 0 และ performance ไม่ต่ำกว่าเดิมเกิน 3 คะแนน (ถ้าตกกว่านั้น ตรวจ `pattern-tile` และขนาดภาพ `HeroChibis` ก่อน)

- [ ] **Step 4: ตรวจการเข้าถึงด้วยแป้นพิมพ์**

เปิด `/` และ `/houses` ใน Edge กด Tab ไล่ตลอดหน้า ตรวจว่า: เห็นกรอบโฟกัสทุกปุ่มและกระเบื้องที่กดได้, ลำดับโฟกัสเรียงจากบนลงล่างตามที่เห็น, ลิงก์ `#clover` บนหน้า `/houses` เลื่อนถึงกระเบื้อง Clover (มี `scroll-mt-20` กันถูกแถบเมนูบัง)

- [ ] **Step 5: สรุปผล**

รายงานผู้ใช้: ผลคำสั่งทุกข้อด้านบน (ผ่าน/ไม่ผ่านตามจริง), คะแนน Lighthouse ก่อน/หลัง, รายการไฟล์ที่ลบ, และสิ่งที่ยังต้องทำ (เฟส 2 admin และเฟส 4 ตรวจรวมที่เหลือ)

---

## Self-Review

**Spec coverage (เฟส 3 + ทิศทางที่เลือก):**
- แบบ 6 + ปุ่ม 14 revised (แท็บ 20) กับหน้าแรก: Task 1 (ปุ่ม), Task 2 (กระเบื้อง) ✔
- ลายจุดเดียวต่อหน้าจอ และเฉพาะ 2 ที่: Task 2 (ช่องตัวละคร), Task 3-4 (ถอดแถบหยัก/ลายออก; ภาพเหมือนใน profile คงเดิม) และกฎ `retired-api` Task 5 ✔
- ถอด `band-wave`, `band-pattern`, `doodle-bg` (3, 3, 2 จุด): Task 3-5 ✔
- หลักการทุกหน้า (หนึ่งเป้าหมายหลัก, ข้อมูลสำคัญที่เดิม, การ์ดไม่เกิน 3-4 ข้อมูล): หน้าแรก 1 ปุ่มหลัก (Task 2 เทสต์ `toHaveCount(1)`); การ์ดสินค้า/โพสต์ไม่ถูกแตะ ⚠ **ช่องว่างที่ตั้งใจ**: ข้อ 3 (จำนวนข้อมูลในการ์ดสินค้า `product-card.tsx` และ `post-card.tsx`) และ shop/room/coins/letters/quiz ผมไม่ได้อ่านโค้ดของไฟล์เหล่านี้ จึงไม่เขียนขั้นตอนแก้ไว้ แผนนี้แตะเฉพาะปุ่มและ token ของหน้าเหล่านั้น (Task 1) แนะนำให้เปิดแผนย่อย "การ์ดสินค้าและโพสต์" หลัง Task 6 โดยดูภาพจาก `p3-after`
- `profile-ui.ts` text px: Task 4 ✔ (ที่ผมพบจากการตรวจจริง)
- สเปกข้อ "ตัวตรวจ lint": เพิ่มกฎ `retired-api` ✔

**Placeholder scan:** ไม่มี TBD ขั้นที่ให้ "ตรวจภาพ" ระบุภาพและสิ่งที่ต้องดู; การแก้ใน `house-detail.tsx`, `contents/page.tsx` ระบุบรรทัด/สตริงเดิมและใหม่ (บรรทัดอ้างอิงจากการอ่านไฟล์วันนี้ ถ้าเฟส 1 ทำให้บรรทัดเลื่อน ให้ค้นหาด้วยสตริงเดิม)

**Type/ชื่อสอดคล้อง:** `HouseTile`, `pattern-tile`, `HomeTiles`, `pillButton()` (`primary`|`secondary`|`ledge`), `retired-api` ใช้ชื่อเดียวกันตลอด; `houses[1]` = Clover ตรงกับ `src/lib/data.ts`

**Review Focus:** HeroChibis/360px/pageerror → เทสต์ Task 2; ลิงก์บ้าน → เทสต์ Task 3; ปุ่มกลืนพื้นเหลือง/EmptySlot/ภาพเหมือน → ตรวจภาพ Task 1, 3, 4
