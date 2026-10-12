# Pawsons rebuild Phase 1: ฐานโปรเจกต์ + design system Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** สร้างโปรเจกต์ Next.js 16 ใหม่ที่ `C:\Users\Pluem\Desktop\pawsons-webapp-next` พร้อม design system ครบชุด (token, ปุ่ม, กระเบื้อง, การ์ด, สถานะ loading/empty/error, navbar/footer), ตัวตรวจ `check:design`, เอกสาร และเทสต์ที่พิสูจน์ว่าทุกอย่างทำงาน

**Architecture:** Tailwind v4 เป็นระบบ styling เดียว token ทั้งหมดอยู่ใน `src/app/globals.css` ชิ้นส่วนร่วมเป็นไฟล์เล็กใน `src/components/` หน้า `/design` เป็นคลังตัวอย่างที่ทุกชิ้นส่วนต้องไปปรากฏและเป็นเป้าของเทสต์ ตัวตรวจ design เป็นสคริปต์ Node ล้วน (`node:test`) ไม่เพิ่ม dependency

**Tech Stack:** Next.js 16, React 19, Tailwind v4, `@phosphor-icons/react`, `cn` (tailwind-merge), Playwright (Edge), Node 22 / npm 11

**Spec:** [docs/superpowers/specs/2026-10-12-pawsons-rebuild-design.md](../specs/2026-10-12-pawsons-rebuild-design.md) (เฟส 1)

**เว็บเดิมเป็นแหล่งอ้างอิง:** `C:\Users\Pluem\Desktop\pawsons-webapp` (อ่านและคัดลอกเฉพาะไฟล์ที่ระบุในแผน ห้ามแก้เว็บเดิม)

## ขอบเขตของแผนนี้

**ทำ:** เฟส 1 ของสเปกเท่านั้น (ฐาน + design system) **ไม่ทำ:** หน้าฟีเจอร์จริง (เฟส 2 เป็นต้นไป), Supabase, Stripe, ล็อกอิน, shadcn primitives (เพิ่มด้วย CLI เมื่อเฟสที่ต้องใช้ ไฟล์ `components.json` มีให้พร้อมแล้ว), `@base-ui/react`, GSAP

**ต่างจากเว็บเดิมโดยตั้งใจ:** ไม่มีเคอร์เซอร์รูปมือ Pawson, ไม่มีเกรนกระดาษ (`noise.png`), ไม่มีปุ่ม "Learn more" ในฟุตเตอร์ (ชี้ไป `/letters` ที่ตัดออก), ไม่มี `Eyebrow`, สีบ้าน 4 สีใช้ค่าเดียวกับข้อมูลบ้านใน `data.ts` เพื่อให้มีแหล่งความจริงเดียว

## Global Constraints

- Node 22+, npm 11 (ตรวจแล้วบนเครื่อง: v22.20.0 / 11.12.1)
- Tailwind v4 เป็นระบบ styling เดียว; `src/app/globals.css` เป็นไฟล์ CSS เดียว ห้ามเพิ่มไฟล์ CSS ของ route หรือ class-name CSS
- Server Components เป็นค่าเริ่มต้น; ใส่ `"use client"` เฉพาะไฟล์ที่ต้องใช้ state, effect หรือ `usePathname`
- ขนาดตัวอักษรใช้เฉพาะ `text-caption|body-sm|body|lead|title|heading` (12/14/16/18/24/32px) หรือ `clamp()` / ขนาดตั้งแต่ 48px ขึ้นไป; ขนาดใหม่ต้องเพิ่มใน `src/lib/utils.ts` ด้วย
- รัศมี `rounded-tile|card-sm|card|full` เท่านั้น (รูปทรงพิเศษต้องอยู่ใน allow list พร้อมเหตุผล)
- ห้ามสี hex ใน class, ห้ามสี default ของ Tailwind แบบมีเลข (`bg-green-500`), ห้าม em dash (`—`) ในไฟล์ `.ts/.tsx`
- ปุ่มหลักมีแบบเดียว: `pillButton()` (เหลือง `bg-sun text-sun-ink` บน ledge อุ่น)
- การเคลื่อนไหว: เปลี่ยนสี/เงา/ยกเล็กน้อย 160ms ease-out เท่านั้น และเคารพ `prefers-reduced-motion`
- ข้อความที่ผู้ใช้เห็นเป็นภาษาไทย ชื่อบ้านและตัวละครเป็นอังกฤษ (ข้อยกเว้นเดียว: หน้า `/design` ที่ `noindex` ใช้ป้ายภาษาอังกฤษได้)
- z-index ใช้เฉพาะชั้นระบบ: navbar และ bottom nav `z-50`, skip link `z-100`
- ห้ามแก้เว็บเดิม; ห้ามใส่คีย์หรือรหัสผ่านใดๆ ลงไฟล์
- ข้อความ commit ลงท้ายด้วย `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
- ตรวจก่อนจบแต่ละ task: `npm run typecheck` (หลัง Task 1)

## Review Focus

- ฟอนต์ FC Iconic Rounded ต้องโหลดจริง (ไม่ตกไปใช้ฟอนต์ระบบแบบเงียบๆ): เทสต์ใน Task 6 ตรวจด้วย `document.fonts.check`
- กฎตัวตรวจต้องไม่จับผิดของที่ถูก (`text-body-sm`, `text-green-ink`, `#000` ในมาสก์, อาร์เรย์สี JS): เทสต์ใน Task 2
- navbar เดสก์ท็อปกับ bottom nav มือถือต้องไม่แสดงพร้อมกัน และไม่มีเลื่อนข้างที่ 360px: เทสต์ใน Task 6
- skip link ต้องเป็นสิ่งแรกที่โฟกัสด้วย Tab และพาไป `#main`: เทสต์ใน Task 6
- ภายใต้ `prefers-reduced-motion` ต้องไม่มี transition: เทสต์ใน Task 6
- ลิงก์ในเมนูที่ยังไม่มีหน้า (`/characters`, `/houses`, `/contents`, `/shop`) ต้องไปหน้า not-found ที่ใช้งานได้ ไม่ใช่หน้าพัง: เทสต์ใน Task 6
- ผลเมื่อปิดภาพ/ฟอนต์: ความกว้างปุ่มต้องไม่ทำให้ข้อความตกบรรทัดที่ 360px (ตรวจภาพใน Task 6)

## โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `components.json`, `playwright.config.ts`, `.gitignore` | ตั้งค่าโปรเจกต์ |
| `scripts/lib/design-rules.mjs` | กฎของตัวตรวจ: `findViolations`, `isExempt` |
| `scripts/design-rules.test.mjs` | เทสต์ของกฎ (`node:test`) |
| `scripts/check-design.mjs`, `scripts/check-design.allow.json` | CLI ตัวตรวจ และรายการยกเว้น |
| `scripts/shoot.mjs` | ถ่ายภาพหน้าจอ 375px / 1280px |
| `src/app/globals.css` | token, ฟอนต์, base, utilities (`press`, `press-card`, `pattern-tile`, `focus-ink`, `page-top`, `wrap`) |
| `src/lib/utils.ts` | `cn` ที่รู้จัก token |
| `src/lib/data.ts` | บ้านทั้ง 4 (เฟส 2 เพิ่มตัวละคร) |
| `src/components/pill-button.tsx` | `pillButton`, `IconDisc`, `textLink` |
| `src/components/paper-ui.tsx` | `roundButton`, `BackButton`, `ChipLink` |
| `src/components/tiles.tsx` | `houseVars`, `HouseTile`, `PatternTile`, `TextTile`, `LinkTile` |
| `src/components/card.tsx` | `Card`, `CardLink` |
| `src/components/states.tsx` | `Bone`, `LoadingStatus`, `EmptyState` |
| `src/components/navigation/nav-links.ts`, `site-nav.tsx` | เมนู (Navbar, MobileTopBar, BottomNav) |
| `src/components/site-footer.tsx` | ฟุตเตอร์ |
| `src/app/layout.tsx`, `page.tsx`, `error.tsx`, `not-found.tsx`, `loading.tsx` | โครงหน้า |
| `src/app/design/page.tsx` | คลังตัวอย่างทุกชิ้นส่วน |
| `tests/foundation.spec.ts` | เทสต์ Playwright ของฐาน |
| `DESIGN.md`, `PRODUCT.md`, `CLAUDE.md`, `AGENTS.md`, `README.md` | เอกสาร |

---

### Task 1: สร้างโปรเจกต์เปล่าที่ build ได้

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `components.json`, `playwright.config.ts`, `.gitignore`
- Create: `src/app/layout.tsx`, `src/app/page.tsx` (ชั่วคราวให้ build ผ่าน)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `start`, `typecheck`, `check:design`, `test:scripts`, `test`, `shoot`, `format`; alias `@/*` ชี้ `./src/*`

- [ ] **Step 1: เริ่ม git และสร้างไฟล์ตั้งค่า**

Run:
```bash
cd /c/Users/Pluem/Desktop/pawsons-webapp-next && git init && git branch -M main
```
Expected: `Initialized empty Git repository`

สร้าง `package.json`:

```json
{
  "name": "pawsons-next",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "check:design": "node scripts/check-design.mjs",
    "test:scripts": "node --test scripts/design-rules.test.mjs",
    "test": "playwright test",
    "shoot": "node scripts/shoot.mjs",
    "format": "prettier --write src tests scripts playwright.config.ts"
  },
  "dependencies": {
    "@phosphor-icons/react": "^2.1.10",
    "cn": "^0.4.0",
    "next": "^16.3.5",
    "react": "^19.3.0",
    "react-dom": "^19.3.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.63.0",
    "@tailwindcss/postcss": "^4.3.3",
    "@types/node": "^26.6.2",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "postcss": "^8.5.28",
    "prettier": "^3.9.8",
    "tailwindcss": "^4.3.3",
    "typescript": "^7.0.2"
  }
}
```

สร้าง `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts"
  ],
  "exclude": ["node_modules"]
}
```

สร้าง `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the dev "N" badge: it covers the mobile bottom nav.
  devIndicators: false,
};

export default nextConfig;
```

สร้าง `postcss.config.mjs`:

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

สร้าง `components.json`:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "phosphor"
}
```

สร้าง `playwright.config.ts` (พอร์ต 3100 เพื่อไม่ชนกับเซิร์ฟเวอร์เว็บเดิมที่ :3000):

```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  use: { baseURL: "http://localhost:3100", channel: "msedge", headless: true },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 120000,
  },
  workers: 1,
  reporter: "list",
});
```

สร้าง `.gitignore`:

```
node_modules/
.next/
out/
*.tsbuildinfo
test-results/
playwright-report/
.env*
!.env.local.example
.DS_Store
supabase/.temp/
.claude/settings.local.json
```

- [ ] **Step 2: สร้างหน้าชั่วคราวและติดตั้ง**

สร้าง `src/app/layout.tsx`:

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
```

สร้าง `src/app/page.tsx`:

```tsx
export default function Home() {
  return <main>Pawsons</main>;
}
```

Run: `npm install`
Expected: ติดตั้งสำเร็จ สร้าง `node_modules/` และ `package-lock.json` (ต้องมีอินเทอร์เน็ต) ถ้าเวอร์ชันใดหาไม่เจอ ให้รายงานข้อความผิดพลาดตามจริง ห้ามเปลี่ยนเวอร์ชันเอง

- [ ] **Step 3: ตรวจว่า build และ typecheck ผ่าน**

Run: `npm run typecheck && npm run build`
Expected: ทั้งสองคำสั่งสำเร็จ (build แสดงเส้นทาง `/`)

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Scaffold Next.js 16 project

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 2: ตัวตรวจ design (TDD)

**Files:**
- Create: `scripts/lib/design-rules.mjs`, `scripts/design-rules.test.mjs`, `scripts/check-design.mjs`, `scripts/check-design.allow.json`

**Interfaces:**
- Produces: `findViolations(source: string, file: string): { file: string; line: number; rule: string; text: string }[]`; `isExempt(file: string): boolean`; npm scripts `check:design`, `test:scripts` (มีแล้วจาก Task 1)

- [ ] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `scripts/design-rules.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { findViolations, isExempt } from "./lib/design-rules.mjs";

const rules = (src, file = "src/app/page.tsx") =>
  findViolations(src, file).map((v) => v.rule);

test("flags tailwind default text sizes", () => {
  assert.deepEqual(rules('<p className="text-sm text-ink">'), ["off-scale-text"]);
  assert.deepEqual(rules('<p className="md:text-lg">'), ["off-scale-text"]);
});

test("does not flag the site's own text tokens", () => {
  assert.deepEqual(rules('<p className="text-body-sm text-body text-caption text-heading">'), []);
  assert.deepEqual(rules('<p className="context-lg">'), []);
});

test("flags small arbitrary text sizes but not display sizes or clamp", () => {
  assert.deepEqual(rules('<p className="text-[11px]">'), ["arbitrary-text-px"]);
  assert.deepEqual(rules('<p className="text-[47px]">'), ["arbitrary-text-px"]);
  assert.deepEqual(rules('<p className="text-[88px] text-[48px] text-[clamp(30px,8vw,38px)]">'), []);
});

test("flags arbitrary radius", () => {
  assert.deepEqual(rules('<i className="rounded-[10px]">'), ["arbitrary-radius"]);
  assert.deepEqual(rules('<i className="rounded-t-[10px]">'), ["arbitrary-radius"]);
  assert.deepEqual(rules('<i className="rounded-card rounded-tile rounded-full">'), []);
});

test("flags hex colours inside arbitrary values", () => {
  assert.deepEqual(rules('<i className="bg-[linear-gradient(90deg,#f7cac9,#dec2e6)]">'), ["arbitrary-hex"]);
  assert.deepEqual(rules('<i className="bg-sun">'), []);
});

test("ignores pure black/white in masks and mixes, and js colour arrays", () => {
  assert.deepEqual(
    rules('<i className="mask-[radial-gradient(ellipse,#000_55%,transparent)] hover:bg-[color-mix(in_srgb,red_90%,#000)]">'),
    [],
  );
  assert.deepEqual(rules('const t = [["#ffc3a0", "#e0c3fc"]];'), []);
});

test("flags tailwind default palette colours with a number", () => {
  assert.deepEqual(rules('<i className="bg-green-500 hover:text-slate-900">'), [
    "default-palette",
    "default-palette",
  ]);
  assert.deepEqual(rules('<i className="text-green-ink text-amber-ink bg-amber bg-green">'), []);
});

test("flags em dash", () => {
  assert.deepEqual(rules("const a = 'x \u2014 y';"), ["em-dash"]);
  assert.deepEqual(rules("const a = 'x - y';"), []);
});

test("ui folder, admin pages and admin components are exempt", () => {
  assert.equal(isExempt("src/components/ui/button.tsx"), true);
  assert.equal(isExempt("src/app/admin/page.tsx"), true);
  assert.equal(isExempt("src/components/admin-metric.tsx"), true);
  assert.equal(isExempt("src/components/pill-button.tsx"), false);
  assert.equal(isExempt("src\\components\\ui\\button.tsx"), true);
});

test("reports the line number and matched text", () => {
  const v = findViolations('a\n<p className="text-sm">\n', "x.tsx");
  assert.deepEqual(v, [{ file: "x.tsx", line: 2, rule: "off-scale-text", text: "text-sm" }]);
});
```

- [ ] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `node --test scripts/design-rules.test.mjs`
Expected: FAIL (`Cannot find module .../design-rules.mjs`)

- [ ] **Step 3: เขียนกฎ**

สร้าง `scripts/lib/design-rules.mjs`:

```js
// Rules that keep the code on the design tokens in globals.css (see DESIGN.md).

const utilityPrefix =
  "bg|text|border|ring|shadow|fill|stroke|from|to|via|outline|divide|decoration|accent|caret";
const palettes =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

export function buildRules() {
  return [
    {
      id: "off-scale-text",
      re: /(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g,
    },
    {
      // Display sizes (48px and up) may stay arbitrary.
      id: "arbitrary-text-px",
      re: /(?<![\w-])text-\[(?:[0-9]|[1-3][0-9]|4[0-7])(?:\.\d+)?px\]/g,
    },
    {
      id: "arbitrary-radius",
      re: /(?<![\w-])rounded(?:-[a-z]{1,2})?-\[[^\]]+\]/g,
    },
    {
      // Only Tailwind arbitrary values (`bg-[...]`, `mask-[...]`). Pure #000 and
      // #fff in masks and colour mixes are fine, and JS colour arrays such as
      // ["#ffc3a0"] are not class strings.
      id: "arbitrary-hex",
      re: /(?<=-)\[[^\]\s]*#(?!(?:000|fff)(?![0-9a-zA-Z]))[0-9a-fA-F]{3,8}(?![0-9a-zA-Z])[^\]]*\]/g,
    },
    {
      // Our tokens never end in a number (`green-ink`, `amber`), Tailwind's do.
      id: "default-palette",
      re: new RegExp(
        `(?<![\\w-])(?:${utilityPrefix})-(?:${palettes})-(?:50|[1-9]00|950)(?![\\w-])`,
        "g",
      ),
    },
    {
      id: "em-dash",
      re: /\u2014/g,
    },
  ];
}

export function isExempt(file) {
  const f = file.replaceAll("\\", "/");
  return (
    f.includes("src/components/ui/") ||
    f.includes("src/app/admin/") ||
    /(^|\/)admin-[^/]*$/.test(f)
  );
}

export function findViolations(source, file) {
  const rules = buildRules();
  const out = [];
  source.split(/\r?\n/).forEach((line, i) => {
    for (const rule of rules) {
      for (const m of line.matchAll(rule.re)) {
        out.push({ file, line: i + 1, rule: rule.id, text: m[0] });
      }
    }
  });
  return out;
}
```

- [ ] **Step 4: รันเทสต์ให้ผ่าน**

Run: `node --test scripts/design-rules.test.mjs`
Expected: PASS ทุกเคส (10 tests)

- [ ] **Step 5: เขียน CLI และรายการยกเว้น**

สร้าง `scripts/check-design.allow.json`:

```json
[]
```

สร้าง `scripts/check-design.mjs`:

```js
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { findViolations, isExempt } from "./lib/design-rules.mjs";

// Each entry: { "file": "src/...", "rule": "arbitrary-radius", "reason": "why" }
const allow = JSON.parse(
  await readFile(new URL("./check-design.allow.json", import.meta.url), "utf8"),
);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) yield full;
  }
}

const found = [];
for await (const file of walk("src")) {
  const rel = file.replaceAll("\\", "/");
  if (isExempt(rel)) continue;
  const source = await readFile(file, "utf8");
  for (const v of findViolations(source, rel)) {
    const allowed = allow.some((a) => a.file === rel && a.rule === v.rule);
    if (!allowed) found.push(v);
  }
}

if (found.length) {
  for (const v of found) console.error(`${v.file}:${v.line}  ${v.rule}  ${v.text}`);
  console.error(`\n${found.length} design violation(s). See DESIGN.md.`);
  process.exit(1);
}
console.log("check:design ok");
```

- [ ] **Step 6: รันตัวตรวจกับโค้ดตอนนี้**

Run: `npm run check:design && npm run test:scripts`
Expected: `check:design ok` และเทสต์ผ่าน

- [ ] **Step 7: Commit**

```bash
git add scripts
git commit -m "Add check:design rules and tests

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Assets, token, base styles, `cn`

**Files:**
- Create (คัดลอกจากเว็บเดิม): `public/fonts/*`, `public/logos/*`, `public/patterns/house-*.svg`, `public/houses/sigils/*`, `public/characters/06_INFP.png`, `public/characters/faces/INFP.png`
- Create: `src/app/globals.css`, `src/lib/utils.ts`, `src/lib/data.ts`
- Modify: `src/app/layout.tsx` (นำเข้า `globals.css` ชั่วคราว)

**Interfaces:**
- Produces: token ทั้งหมดเป็น utilities (`bg-paper`, `text-ink`, `shadow-ledge`, `rounded-card`, `text-body` ฯลฯ); utilities `press`, `press-card`, `pattern-tile`, `focus-ink`, `page-top`, `wrap`; `cn(...)`; `houses`, `House`, `houseSigilSrc(house)`, `houseBackground(house)`

- [ ] **Step 1: คัดลอก assets จากเว็บเดิม**

Run:
```bash
OLD=/c/Users/Pluem/Desktop/pawsons-webapp/public
NEW=/c/Users/Pluem/Desktop/pawsons-webapp-next/public
mkdir -p $NEW/fonts $NEW/logos $NEW/patterns $NEW/houses/sigils $NEW/characters/faces
cp $OLD/fonts/* $NEW/fonts/
cp $OLD/logos/* $NEW/logos/
cp $OLD/patterns/house-*.svg $NEW/patterns/
cp $OLD/houses/sigils/* $NEW/houses/sigils/
cp $OLD/characters/06_INFP.png $NEW/characters/
cp $OLD/characters/faces/INFP.png $NEW/characters/faces/
ls $NEW/fonts $NEW/patterns $NEW/houses/sigils
```
Expected: ฟอนต์ 5 ไฟล์ (`fc-iconic-rounded.otf`, `en-regular.woff2`, `en-bold.woff2`, `th-regular.woff2`, `th-bold.woff2`), ลาย 4 ไฟล์ (`house-clover.svg`, `house-dandelion.svg`, `house-forget-me-not.svg`, `house-lavender.svg`), ตราบ้าน 4 ไฟล์ (`blue.svg`, `green.svg`, `purple.svg`, `yellow.svg`) (รูปตัวละครที่เหลือและ `reference/chibis` ย้ายในเฟส 2)

- [ ] **Step 2: ข้อมูลบ้าน**

สร้าง `src/lib/data.ts` (คัดลอกค่าจากเว็บเดิมตรงตัว เฟส 2 จะเพิ่มตัวละครและควิซต่อท้ายไฟล์นี้):

```ts
export const houses = [
  {
    id: "lavender",
    name: "Lavender",
    thai: "บ้านของนักคิด",
    groupTitle: "THE VISIONARIES",
    color: "#EEE9F5",
    gradientStart: "#FAF8FC",
    gradientEnd: "#EAE0FC",
    ink: "#674277",
    badgeColor: "#74549E",
    sigil: "sigils/purple.svg",
    description: "พื้นที่ให้ความสงสัยได้เติบโต และทุกความคิดได้เป็นตัวเอง",
    motto: "A little wonder goes a long way.",
  },
  {
    id: "clover",
    name: "Clover",
    thai: "บ้านของหัวใจอ่อนโยน",
    groupTitle: "THE VELVETEENS",
    color: "#EAF7E8",
    gradientStart: "#F9FBF5",
    gradientEnd: "#DBEED5",
    ink: "#173E2C",
    badgeColor: "#459273",
    sigil: "sigils/green.svg",
    description: "โอบกอดความรู้สึก ความฝัน และสิ่งเล็ก ๆ ที่มีความหมาย",
    motto: "Soft hearts make a lovely world.",
  },
  {
    id: "forget-me-not",
    name: "Forget-me-not",
    thai: "บ้านของความใส่ใจ",
    groupTitle: "THE VIGILS",
    color: "#EEF6FF",
    gradientStart: "#F8FAFC",
    gradientEnd: "#DCECFB",
    ink: "#183B64",
    badgeColor: "#447EB9",
    sigil: "sigils/blue.svg",
    description: "ความอบอุ่นจากคนที่อยู่ข้าง ๆ และรายละเอียดที่ไม่เคยถูกลืม",
    motto: "It’s the little things that matter.",
  },
  {
    id: "dandelion",
    name: "Dandelion",
    thai: "บ้านของนักสำรวจ",
    groupTitle: "THE VOYAGEURS",
    color: "#FFF7D7",
    gradientStart: "#FCFAF3",
    gradientEnd: "#F9EBBB",
    ink: "#493A0E",
    badgeColor: "#BD7A38",
    sigil: "sigils/yellow.svg",
    description: "เปิดประตูให้วันธรรมดาได้พาเราไปพบเรื่องใหม่ ๆ",
    motto: "Let the day surprise you.",
  },
] as const;

export type House = (typeof houses)[number];

export const houseSigilSrc = (house: House) => `/houses/${house.sigil}`;

export function houseBackground(house: House) {
  return `linear-gradient(145deg, ${house.gradientStart} 0%, ${house.color} 55%, ${house.gradientEnd} 100%)`;
}
```

- [ ] **Step 3: `cn` ที่รู้จัก token**

สร้าง `src/lib/utils.ts`:

```ts
import { createCn } from "cn/config";

// Teach the class merger the site's own tokens (see @theme in globals.css),
// so a size such as `text-body-sm` is a font size and never mistaken for a
// colour that overrides `text-ink`.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["caption", "body-sm", "body", "lead", "title", "heading"],
        },
      ],
      rounded: [{ rounded: ["tile", "card-sm", "card"] }],
      "rounded-t": [{ "rounded-t": ["tile", "card-sm", "card"] }],
      "rounded-l": [{ "rounded-l": ["tile", "card-sm", "card"] }],
    },
  },
});
```

- [ ] **Step 4: `globals.css` ทั้งไฟล์**

สร้าง `src/app/globals.css`:

```css
@import "tailwindcss";

/* Small phones (360px and narrower). */
@custom-variant tiny (@media (width <= 360px));

/* shadcn colours read these variables (components are added with the shadcn
   CLI in later phases): :root maps them to the paper palette. */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted-bg);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --font-sans:
    "FC Iconic Rounded", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif;
}

/* Pawsons design tokens (see DESIGN.md). Use them as utilities: bg-paper,
   text-ink, border-line, shadow-ledge, rounded-card, text-body... */
@theme {
  /* The one transition: short and ease-out. */
  --default-transition-duration: 160ms;
  --default-transition-timing-function: ease-out;

  /* Extra breakpoints: xs is 480px (use max-xs for phones); split is 861px,
     where two-column page heroes start. md (768px) is the main split. */
  --breakpoint-xs: 30rem;
  --breakpoint-split: 53.8125rem;

  --font-line: "LINE Seed EN", "LINE Seed TH", system-ui, sans-serif;

  /* Surface and text */
  --color-paper: #f7f5ee;
  --color-cream: #fffdf9;
  --color-paper-soft: #f2efe7;
  --color-ink: #181818;
  --color-ink-soft: #2a2a2a;
  --color-ink-muted: rgb(24 24 24 / 0.62);
  --color-ink-faint: rgb(24 24 24 / 0.42);
  --color-line: rgb(24 24 24 / 0.08);
  --color-line-strong: rgb(24 24 24 / 0.16);

  /* Accent: sun is the one accent, navy the dark button. */
  --color-sun: #ffdf42;
  --color-sun-ink: #523908;
  --color-navy: #142d3b;

  /* Status: green = success, amber = warning (stock, pending), blue = info,
     danger = errors and sign out. */
  --color-green: #3d7f58;
  --color-green-ink: #2f5d3e;
  --color-amber: #e0a52b;
  --color-amber-ink: #8a600a;
  --color-blue-ink: #2f5f8a;
  --color-danger: #b54744;
  --color-danger-ink: #8e3431;
  --color-danger-tint: #fbefec;

  /* House tints, the same colours as `color` in src/lib/data.ts. */
  --color-lavender: #eee9f5;
  --color-clover: #eaf7e8;
  --color-forget: #eef6ff;
  --color-dandelion: #fff7d7;

  /* Ledges: the solid bands under cards and buttons (see `press`). */
  --color-ledge: #d7d3cc;
  --color-ledge-2: #e6e1d8;
  --color-ledge-warm: #e2d3a4;
  --color-ledge-navy: #0a1a23;

  /* Corner radii: inner tiles and pictures, small and large cards. Pills and
     circles use rounded-full. */
  --radius-tile: 14px;
  --radius-card-sm: 22px;
  --radius-card: 28px;

  /* Type scale for fixed-size text. None of these set a line-height; the
     page's inherited one stays. Fluid headlines use clamp(). */
  --text-caption: 12px;
  --text-body-sm: 14px;
  --text-body: 16px;
  --text-lead: 18px;
  --text-title: 24px;
  --text-heading: 32px;

  /* Shadows: soft paper elevation, a card lift, and solid "ledges" under
     cream cards and buttons. */
  --shadow-soft: 0 2px 8px -2px rgb(24 24 24 / 0.04);
  --shadow-card:
    0 14px 34px -10px rgb(24 24 24 / 0.08), 0 2px 6px -1px rgb(24 24 24 / 0.04);
  --shadow-ledge: 0 4px 0 var(--color-ledge), 0 8px 0 var(--color-ledge-2);
  --shadow-ledge-sm: 0 3px 0 var(--color-ledge), 0 5px 0 var(--color-ledge-2);
  --shadow-ledge-pressed: 0 1px 0 var(--color-ledge), 0 2px 0 var(--color-ledge-2);
}

/* The site font: one file for Thai and English. It has a single weight, so the
   range below stops the browser from faking a bold on top of it. */
@font-face {
  font-family: "FC Iconic Rounded";
  src: url("/fonts/fc-iconic-rounded.otf") format("opentype");
  font-weight: 100 900;
  font-display: swap;
}
/* LINE Seed is only for /admin (see --font-line). */
@font-face {
  font-family: "LINE Seed EN";
  src: url("/fonts/en-regular.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: "LINE Seed EN";
  src: url("/fonts/en-bold.woff2") format("woff2");
  font-weight: 600 700;
  font-display: swap;
}
@font-face {
  font-family: "LINE Seed TH";
  src: url("/fonts/th-regular.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: "LINE Seed TH";
  src: url("/fonts/th-bold.woff2") format("woff2");
  font-weight: 600 700;
  font-display: swap;
}

:root {
  /* Strength of the one house pattern (public/patterns/) on a pattern-tile. */
  --pattern-opacity: 0.6;

  /* shadcn tokens (see @theme inline) on the paper palette */
  --background: var(--color-paper);
  --foreground: var(--color-ink);
  --card: var(--color-cream);
  --card-foreground: var(--color-ink);
  --popover: var(--color-cream);
  --popover-foreground: var(--color-ink);
  --primary: var(--color-ink);
  --primary-foreground: var(--color-cream);
  --secondary: var(--color-paper-soft);
  --secondary-foreground: var(--color-ink);
  --muted-bg: var(--color-paper-soft);
  --muted-foreground: var(--color-ink-muted);
  --accent: var(--color-clover);
  --accent-foreground: var(--color-ink);
  --border: var(--color-line-strong);
  --input: var(--color-line-strong);
  --ring: var(--color-green);
  --destructive: var(--color-danger);
  --destructive-foreground: var(--color-cream);
  --radius: 0.75rem;

  color-scheme: light;
}

@layer base {
  /* shadcn components draw plain `border` in the theme border colour. */
  *,
  ::before,
  ::after {
    border-color: var(--border);
  }

  html {
    scroll-padding-top: 110px;
    scrollbar-gutter: stable;
    @variant max-md {
      scrollbar-gutter: auto;
    }
  }

  body {
    isolation: isolate;
    overflow-x: hidden;
    background: var(--background);
    color: var(--foreground);
    font-size: 16px;
    line-height: 1.65;
    caret-color: transparent;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* Links and buttons ease their colour, shadow and small movements; what
     they contain (icons, pictures, labels) eases its own lift or nudge. */
  a,
  button,
  summary,
  [role="button"],
  [role="tab"] {
    transition-property:
      color, background-color, border-color, text-decoration-color, opacity,
      box-shadow, translate, scale, rotate;
    transition-duration: var(--default-transition-duration);
    transition-timing-function: var(--default-transition-timing-function);
  }
  :where(a, button) :is(svg, img, span) {
    transition-property: translate, scale, rotate, color, opacity;
    transition-duration: var(--default-transition-duration);
    transition-timing-function: var(--default-transition-timing-function);
  }
  input,
  textarea,
  select {
    transition-property: border-color, box-shadow;
    transition-duration: var(--default-transition-duration);
    transition-timing-function: var(--default-transition-timing-function);
  }
  /* Reduced motion: every state change is instant. */
  @media (prefers-reduced-motion: reduce) {
    *,
    ::before,
    ::after {
      transition-duration: 0s !important;
    }
  }

  input,
  textarea,
  [contenteditable="true"] {
    caret-color: auto;
  }

  a,
  button,
  input {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  button:not(:disabled),
  [role="button"]:not(:disabled) {
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  h1,
  h2,
  h3 {
    font-weight: 600;
    color: var(--color-ink);
  }
  h1 {
    font-size: clamp(34px, 4.4vw, 56px);
    line-height: 1.2;
    letter-spacing: -1.4px;
  }
  h2 {
    font-size: clamp(26px, 3vw, 38px);
    line-height: 1.28;
    letter-spacing: -0.8px;
  }
  h3 {
    font-size: 22px;
    line-height: 1.32;
    letter-spacing: -0.4px;
  }
  p {
    color: var(--color-ink-muted);
  }

  input::placeholder {
    color: rgb(24 24 24 / 0.4);
  }

  :is(a, button, input):focus-visible {
    outline: 3px solid var(--color-green);
    outline-offset: 3px;
  }

  ::selection {
    background: #dcebd6;
    color: #122e1c;
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background: rgb(24 24 24 / 0.14);
    border-radius: 9999px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: rgb(24 24 24 / 0.26);
  }
}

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

/* Buttons and cards stand on a solid ledge that rises 2px on hover and
   keyboard focus and sinks when pressed, over a short ease-out transition
   (none under reduced motion). Tune with --depth, --ledge and --ledge-2
   (an optional outer band). */
@utility press {
  --depth: 4px;
  box-shadow:
    0 var(--depth) 0 var(--ledge, var(--color-ledge)),
    0 calc(var(--depth) * 1.75) 0 var(--ledge-2, transparent);
  transition:
    translate var(--default-transition-duration) ease-out,
    box-shadow var(--default-transition-duration) ease-out,
    color var(--default-transition-duration) ease-out,
    background-color var(--default-transition-duration) ease-out,
    border-color var(--default-transition-duration) ease-out;
  &:not(:disabled, [aria-disabled="true"]):focus-visible {
    translate: 0 -2px;
    box-shadow:
      0 calc(var(--depth) + 2px) 0 var(--ledge, var(--color-ledge)),
      0 calc(var(--depth) * 1.75 + 2px) 0 var(--ledge-2, transparent);
  }
  @media (hover: hover) {
    &:not(:disabled, [aria-disabled="true"]):hover {
      translate: 0 -2px;
      box-shadow:
        0 calc(var(--depth) + 2px) 0 var(--ledge, var(--color-ledge)),
        0 calc(var(--depth) * 1.75 + 2px) 0 var(--ledge-2, transparent);
    }
  }
  &:not(:disabled, [aria-disabled="true"]):active {
    translate: 0 var(--depth);
    box-shadow:
      0 0 0 var(--ledge, var(--color-ledge)),
      0 calc(var(--depth) * 0.5) 0 var(--ledge-2, transparent);
  }
}

/* `press` with the second, lighter ledge band by default: cards and chips.
   Keep its body in step with `press` above. */
@utility press-card {
  --depth: 4px;
  box-shadow:
    0 var(--depth) 0 var(--ledge, var(--color-ledge)),
    0 calc(var(--depth) * 1.75) 0 var(--ledge-2, var(--color-ledge-2));
  transition:
    translate var(--default-transition-duration) ease-out,
    box-shadow var(--default-transition-duration) ease-out,
    color var(--default-transition-duration) ease-out,
    background-color var(--default-transition-duration) ease-out,
    border-color var(--default-transition-duration) ease-out;
  &:not(:disabled, [aria-disabled="true"]):focus-visible {
    translate: 0 -2px;
    box-shadow:
      0 calc(var(--depth) + 2px) 0 var(--ledge, var(--color-ledge)),
      0 calc(var(--depth) * 1.75 + 2px) 0 var(--ledge-2, var(--color-ledge-2));
  }
  @media (hover: hover) {
    &:not(:disabled, [aria-disabled="true"]):hover {
      translate: 0 -2px;
      box-shadow:
        0 calc(var(--depth) + 2px) 0 var(--ledge, var(--color-ledge)),
        0 calc(var(--depth) * 1.75 + 2px) 0 var(--ledge-2, var(--color-ledge-2));
    }
  }
  &:not(:disabled, [aria-disabled="true"]):active {
    translate: 0 var(--depth);
    box-shadow:
      0 0 0 var(--ledge, var(--color-ledge)),
      0 calc(var(--depth) * 0.5) 0 var(--ledge-2, var(--color-ledge-2));
  }
}

/* Ink focus ring for links and buttons inside (character, house, shop and
   contents pages); --focus-ring and --focus-offset tune it. */
@utility focus-ink {
  & :is(a, button):focus-visible {
    outline: 2px solid var(--focus-ring, var(--color-ink));
    outline-offset: var(--focus-offset, 3px);
  }
}

/* Space between the navbar and the first thing on a page (usually the back
   button), the same on every page. */
@utility page-top {
  padding-top: 40px;
  @variant max-md {
    padding-top: 24px;
  }
}

/* Centered page column: the one content width for every page (the navbar
   matches it at 1040px). */
@utility wrap {
  width: min(1040px, calc(100% - 40px));
  margin-inline: auto;
  @variant tiny {
    width: calc(100% - 20px);
  }
}
```

- [ ] **Step 5: นำเข้า CSS และตรวจ**

แก้ `src/app/layout.tsx` ให้นำเข้า CSS (ชั่วคราว Task 5 จะเขียนใหม่ทั้งไฟล์):

```tsx
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
```

Run: `npm run typecheck && npm run build && npm run check:design`
Expected: ทั้งสามสำเร็จ (build จะล้มถ้า CSS ผิดไวยากรณ์ ให้แก้ตามข้อความผิดพลาดของ Tailwind)

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add design tokens, fonts, base styles and house data

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 4: ชิ้นส่วนร่วม (ปุ่ม, กระเบื้อง, การ์ด, สถานะ)

**Files:**
- Create: `src/components/pill-button.tsx`, `src/components/paper-ui.tsx`, `src/components/tiles.tsx`, `src/components/card.tsx`, `src/components/states.tsx`

**Interfaces:**
- Consumes: `cn` (Task 3), `houses`/`House` (Task 3)
- Produces:
  - `pillButton(options?: { variant?: "primary" | "secondary"; size?: "md" | "sm" }): string`, `IconDisc({ children, className })`, `textLink: string`
  - `roundButton: string`, `BackButton({ href, label, className })`, `ChipLink(props: ComponentProps<typeof Link>)`
  - `houseVars(house: House): CSSProperties`, `HouseTile`, `PatternTile`, `TextTile`, `LinkTile`
  - `Card`, `CardLink`
  - `Bone({ className })`, `LoadingStatus({ className, children })`, `EmptyState({ title, children, action })`

- [ ] **Step 1: ปุ่ม**

สร้าง `src/components/pill-button.tsx`:

```tsx
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
    "press border-ink/10 bg-cream text-ink [--depth:3px] hover:border-ink/18 [&_[data-slot=disc]]:bg-ink/5 hover:[&_[data-slot=disc]]:bg-ink/8",
};

type PillOptions = {
  variant?: keyof typeof tones;
  size?: keyof typeof sizes;
};

/**
 * Pawsons pill button classes, for <Link>, <a> and <button> alike:
 *   <Link className={pillButton()} href="/quiz">Start</Link>
 */
export function pillButton({
  variant = "primary",
  size = "md",
}: PillOptions = {}) {
  return cn(
    base,
    "rounded-full border font-semibold",
    sizes[size],
    tones[variant],
  );
}

/**
 * Round icon chip at the end of a pill button; nudges up-right on hover.
 * Its negative margin tightens the pill's right padding around it.
 */
export function IconDisc({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      data-slot="disc"
      aria-hidden="true"
      className={cn(
        "-my-0.5 -mr-3 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/8 text-body-sm group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Inline text link; an aria-hidden arrow inside nudges on hover. */
export const textLink =
  "inline-flex items-center gap-1.5 py-1 text-body font-medium whitespace-nowrap text-ink hover:[&>[aria-hidden=true]]:translate-x-0.5 hover:[&>[aria-hidden=true]]:-translate-y-0.5";
```

สร้าง `src/components/paper-ui.tsx`:

```tsx
import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Round cream button with an ink-blue icon (back, cart). */
export const roundButton =
  "grid size-[46px] shrink-0 place-items-center rounded-full bg-cream text-navy press [--depth:3px]";

/** The round back button used at the top of every detail page. */
export function BackButton({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(roundButton, className)}
      aria-label={label}
      title={label}
    >
      <ArrowLeftIcon size={20} weight="bold" aria-hidden="true" />
    </Link>
  );
}

/** Small cream chip link on a ledge (filters, "see all"). */
export function ChipLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-cream pr-3 pl-4 text-body-sm font-semibold whitespace-nowrap text-ink press-card [--depth:3px]",
        className,
      )}
      {...props}
    />
  );
}
```

- [ ] **Step 2: กระเบื้องและการ์ด**

สร้าง `src/components/tiles.tsx`:

```tsx
import Link from "next/link";
import type { ComponentProps, CSSProperties } from "react";
import type { House } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Colour, pattern and accents of one house, as CSS variables for HouseTile and PatternTile. */
export function houseVars(house: House) {
  return {
    "--band": house.color,
    "--pattern": `url("/patterns/house-${house.id}.svg")`,
    "--house": house.badgeColor,
    "--house-ink": house.ink,
  } as CSSProperties;
}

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

/** A tile with the house pattern. Needs style={houseVars(house)}. One per screen. */
export function PatternTile({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("pattern-tile rounded-card", className)}
      {...props}
    />
  );
}

/** The cream text tile on a ledge (heading, a line of copy, one action). */
export function TextTile({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "grid content-center justify-items-start gap-4 rounded-card bg-cream p-6 shadow-ledge md:p-12",
        className,
      )}
      {...props}
    />
  );
}

/** A destination tile: flat tint (bg-lavender, bg-clover...), rises on hover like every card. */
export function LinkTile({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "group flex flex-col items-center gap-3 rounded-card-sm px-4 pt-[22px] pb-5 text-center text-ink press-card [--depth:3px]",
        className,
      )}
      {...props}
    />
  );
}
```

สร้าง `src/components/card.tsx`:

```tsx
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const surface = "rounded-card-sm bg-cream p-3 md:p-4";

/** Cream card on a still ledge (information only). */
export function Card({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cn(surface, "shadow-ledge-sm", className)}
      {...props}
    />
  );
}

/** Cream card that is a link: the ledge rises on hover and sinks when pressed. */
export function CardLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(surface, "block press-card [--depth:3px]", className)}
      {...props}
    />
  );
}
```

- [ ] **Step 3: สถานะ loading / empty**

สร้าง `src/components/states.tsx`:

```tsx
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One placeholder shape: flat, faint, one corner radius, laid out like the page. */
export function Bone({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block rounded-tile bg-ink/5", className)}
    />
  );
}

/** Wrapper that announces the loading state to screen readers. */
export function LoadingStatus({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-label="กำลังโหลด" className={className}>
      {children}
      <span className="sr-only">กำลังโหลด…</span>
    </div>
  );
}

/** Centered message for not-found, errors and empty lists. */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="wrap grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16 text-center">
      <h1 className="text-heading">{title}</h1>
      {children ? <p className="max-w-[36ch] text-body">{children}</p> : null}
      {action}
    </section>
  );
}
```

- [ ] **Step 4: ตรวจ**

Run: `npm run typecheck && npm run check:design`
Expected: ผ่านทั้งคู่ (ถ้า `check:design` จับ `text-sm`/สี default/em dash ในไฟล์ที่เขียนข้างบน แปลว่าคัดลอกผิด ให้แก้ให้ตรง)

- [ ] **Step 5: Commit**

```bash
git add src
git commit -m "Add shared components: buttons, tiles, cards, states

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Navbar, footer, layout, หน้า error/not-found/loading

**Files:**
- Create: `src/components/navigation/nav-links.ts`, `src/components/navigation/site-nav.tsx`, `src/components/site-footer.tsx`
- Modify: `src/app/layout.tsx` (เขียนใหม่ทั้งไฟล์), `src/app/page.tsx` (เขียนใหม่ทั้งไฟล์)
- Create: `src/app/error.tsx`, `src/app/not-found.tsx`, `src/app/loading.tsx`

**Interfaces:**
- Consumes: `cn`, `pillButton`, `TextTile`, `EmptyState`, `Bone`, `LoadingStatus`
- Produces: `NAV_LINKS`, `isNavActive(pathname, href)`, `SiteNav()` (Client), `SiteFooter()` (Server)

- [ ] **Step 1: ลิงก์เมนู**

สร้าง `src/components/navigation/nav-links.ts`:

```ts
import {
  BookOpenTextIcon,
  HouseLineIcon,
  PawPrintIcon,
  StorefrontIcon,
  type Icon,
} from "@phosphor-icons/react";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
}

export const NAV_LINKS: NavItem[] = [
  { href: "/characters", label: "Paws", icon: PawPrintIcon },
  { href: "/houses", label: "Houses", icon: HouseLineIcon },
  { href: "/contents", label: "Contents", icon: BookOpenTextIcon },
  { href: "/shop", label: "Shop", icon: StorefrontIcon },
];

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
```

- [ ] **Step 2: เมนูเดสก์ท็อป, แถบบนมือถือ, เมนูล่างมือถือ**

สร้าง `src/components/navigation/site-nav.tsx`:

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isNavActive, NAV_LINKS } from "./nav-links";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green";

/** Desktop (768px and up): floating cream bar with the logo and four links. */
function Navbar() {
  const pathname = usePathname();
  return (
    <div className="pointer-events-none sticky top-4 z-50 w-full px-4 max-md:hidden">
      <header className="pointer-events-auto mx-auto flex h-16 max-w-[1040px] items-center justify-between gap-3 rounded-full bg-cream py-2 pr-3 pl-6 shadow-card">
        <Link
          href="/"
          aria-label="Pawsons หน้าแรก"
          className={cn(
            "flex min-h-11 shrink-0 items-center rounded-tile hover:opacity-75",
            focus,
          )}
        >
          <Image
            src="/logos/Logo_main.svg"
            width={130}
            height={30}
            alt="pawsons"
            preload
            className="h-7 w-[125px] object-contain max-lg:w-24"
          />
        </Link>
        <nav aria-label="Main Navigation" className="ml-auto">
          <ul className="flex gap-1 max-lg:gap-0.5">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = isNavActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-full px-3.5 py-2 text-body-sm font-medium whitespace-nowrap max-lg:gap-1.5 max-lg:px-2.5",
                      focus,
                      active
                        ? "bg-sun font-semibold text-sun-ink"
                        : "text-ink-muted hover:bg-paper-soft hover:text-ink",
                    )}
                  >
                    <Icon
                      className="size-[18px] max-lg:hidden"
                      aria-hidden="true"
                      weight={active ? "fill" : "bold"}
                    />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
    </div>
  );
}

/** Phones: the logo on its own row at the top (scrolls away). */
function MobileTopBar() {
  return (
    <div className="flex h-14 items-center justify-center md:hidden">
      <Link
        href="/"
        aria-label="Pawsons หน้าแรก"
        className={cn("flex min-h-11 items-center rounded-tile", focus)}
      >
        <Image
          src="/logos/Logo_main.svg"
          width={130}
          height={30}
          alt="pawsons"
          className="h-7 w-[125px] object-contain"
        />
      </Link>
    </div>
  );
}

/** Phones: floating bar at the bottom with the four links. */
function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 rounded-full bg-cream shadow-card md:hidden"
    >
      <ul className="flex items-stretch justify-around px-2 py-1">
        {NAV_LINKS.map(({ href, label, icon: Icon }) => {
          const active = isNavActive(pathname, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-full",
                  focus,
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full",
                    active ? "bg-sun text-sun-ink" : "text-ink-muted",
                  )}
                >
                  <Icon
                    size={22}
                    aria-hidden="true"
                    weight={active ? "fill" : "bold"}
                  />
                </span>
                <span
                  className={cn(
                    "text-caption leading-[1.2] font-semibold",
                    active ? "text-ink" : "text-ink-muted",
                  )}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SiteNav() {
  return (
    <>
      <Navbar />
      <MobileTopBar />
      <BottomNav />
    </>
  );
}
```

- [ ] **Step 3: ฟุตเตอร์**

สร้าง `src/components/site-footer.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    // On phones the bottom padding leaves room for the bottom navigation.
    <footer className="wrap flex flex-wrap items-center justify-between gap-8 pt-10 pb-11 max-md:flex-col max-md:gap-5 max-md:pt-9 max-md:pb-[calc(96px+env(safe-area-inset-bottom,16px))] max-md:text-center">
      <Link
        href="/"
        className="group flex shrink-0 items-center"
        aria-label="Pawsons หน้าแรก"
      >
        <Image
          src="/logos/Logo_main.svg"
          alt="pawsons"
          width={125}
          height={28}
          className="h-7 w-[125px] object-contain group-hover:opacity-80"
        />
      </Link>
      <div className="flex flex-col gap-0.5">
        <p className="text-body-sm font-medium text-ink">
          A little place to be you.
        </p>
        <span className="text-body-sm text-ink-muted">
          ค่อย ๆ รู้จักกัน ในจังหวะของคุณ
        </span>
      </div>
      <small className="ml-auto text-caption text-ink-muted max-md:ml-0">
        © {new Date().getFullYear()} Pawsons
      </small>
    </footer>
  );
}
```

- [ ] **Step 4: layout และหน้าแรกชั่วคราว**

เขียน `src/app/layout.tsx` ใหม่ทั้งไฟล์:

```tsx
import type { Metadata, Viewport } from "next";
import { SiteNav } from "@/components/navigation/site-nav";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Pawsons | A little place to be you",
    template: "%s | Pawsons",
  },
  description:
    "พักสักนิด ทำความรู้จักตัวเอง และพบเพื่อนตัวน้อยในโลกของ Pawsons",
  icons: { icon: "/logos/Logo_main.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <head>
        <link
          rel="preload"
          href="/fonts/fc-iconic-rounded.otf"
          as="font"
          type="font/otf"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a
          className="fixed top-3 left-3 z-100 -translate-y-[160%] rounded-full bg-ink px-[18px] py-2.5 text-body-sm text-cream focus:translate-y-0"
          href="#main"
        >
          ข้ามไปเนื้อหา
        </a>
        <SiteNav />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
```

เขียน `src/app/page.tsx` ใหม่ทั้งไฟล์ (เฟส 2 จะแทนด้วยหน้าแรกจริง):

```tsx
import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { TextTile } from "@/components/tiles";

export default function Home() {
  return (
    <div className="wrap pt-6 pb-16 md:pt-10">
      <TextTile aria-labelledby="home-title">
        <h1
          id="home-title"
          className="text-[clamp(30px,8vw,38px)] leading-[1.1] tracking-[-0.025em] text-balance md:text-[clamp(44px,5vw,64px)]"
        >
          A little place
          <br />
          to be you.
        </h1>
        <p className="max-w-[34ch] text-body leading-[1.85] text-ink-soft text-pretty">
          กำลังสร้างหน้าแรกใหม่ ดูชุดชิ้นส่วนที่ใช้สร้างเว็บได้ที่หน้าตัวอย่าง
        </p>
        <Link href="/design" className={pillButton()}>
          ดูหน้าตัวอย่าง
        </Link>
      </TextTile>
    </div>
  );
}
```

- [ ] **Step 5: หน้า error, not-found, loading**

สร้าง `src/app/not-found.tsx`:

```tsx
import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";

export default function NotFound() {
  return (
    <EmptyState
      title="ดูเหมือนเราจะหลงทางนิดหน่อย"
      action={
        <Link href="/" className={pillButton()}>
          กลับหน้าแรก
        </Link>
      }
    >
      หน้านี้ยังไม่มี แต่เพื่อน ๆ รอคุณอยู่ที่บ้านนะ
    </EmptyState>
  );
}
```

สร้าง `src/app/error.tsx`:

```tsx
"use client";

import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <EmptyState
      title="ขอพักสักครู่นะ"
      action={
        <button type="button" className={pillButton()} onClick={reset}>
          ลองอีกครั้ง
        </button>
      }
    >
      หน้านี้โหลดไม่สำเร็จ ลองอีกครั้งได้เลย
    </EmptyState>
  );
}
```

สร้าง `src/app/loading.tsx`:

```tsx
import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap grid gap-3 pt-6 md:pt-10">
      <Bone className="h-[220px] rounded-card md:h-[320px]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Bone className="h-[150px] rounded-card-sm" />
        <Bone className="h-[150px] rounded-card-sm" />
        <Bone className="h-[150px] rounded-card-sm" />
        <Bone className="h-[150px] rounded-card-sm" />
      </div>
    </LoadingStatus>
  );
}
```

- [ ] **Step 6: ตรวจ**

Run: `npm run typecheck && npm run check:design && npm run build`
Expected: ผ่านทั้งหมด (build แสดง `/` และ `/_not-found`)

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Add navigation, footer, layout and state pages

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 6: หน้า `/design` + เทสต์ (TDD) + ภาพหน้าจอ

**Files:**
- Create: `tests/foundation.spec.ts`, `src/app/design/page.tsx`, `scripts/shoot.mjs`

**Interfaces:**
- Consumes: ทุกชิ้นส่วนจาก Task 4-5
- Produces: คลังตัวอย่างที่ `/design` (noindex) และเทสต์ฐาน

- [ ] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/foundation.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("fonts: the site font really loads", async ({ page }) => {
  await page.goto("/design");
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('16px "FC Iconic Rounded"');
  });
  expect(loaded).toBe(true);
  await expect(page.locator("body")).toHaveCSS(
    "font-family",
    /FC Iconic Rounded/,
  );
});

test("the one primary button is a yellow pill with sun ink text", async ({ page }) => {
  await page.goto("/design");
  const button = page.getByTestId("primary-button");
  await expect(button).toHaveCSS("background-color", "rgb(255, 223, 66)");
  await expect(button).toHaveCSS("color", "rgb(82, 57, 8)");
  await expect(button).toHaveCSS("border-radius", "9999px");
});

test("pattern tile paints the house pattern", async ({ page }) => {
  await page.goto("/design");
  const tile = page.getByTestId("pattern-tile");
  await expect(tile).toHaveCSS("background-image", /house-clover\.svg/);
  await expect(tile).toHaveCSS("border-radius", "28px");
});

test("desktop shows the navbar, phones show the bottom nav, never both", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/design");
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Mobile Bottom Navigation" })).toBeVisible();
});

test("no sideways scroll at 360px on the home and design pages", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/", "/design"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("skip link is first in the tab order and jumps to the content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "ข้ามไปเนื้อหา" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  expect(page.url()).toContain("#main");
});

test("keyboard focus is visible on the primary button", async ({ page }) => {
  await page.goto("/design");
  await page.getByTestId("primary-button").focus();
  await expect(page.getByTestId("primary-button")).toHaveCSS("outline-style", "solid");
});

test("reduced motion: no transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design");
  await expect(page.getByTestId("primary-button")).toHaveCSS("transition-duration", "0s");
});

test("links to pages that do not exist yet land on a working not-found page", async ({ page }) => {
  await page.goto("/characters");
  await expect(
    page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "กลับหน้าแรก" }).click();
  await expect(
    page.getByRole("heading", { name: "A little place to be you." }),
  ).toBeVisible();
});

test("loading skeleton announces itself to screen readers", async ({ page }) => {
  await page.goto("/design");
  await expect(page.getByTestId("loading-demo").getByRole("status", { name: "กำลังโหลด" })).toBeVisible();
});
```

- [ ] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npm test`
Expected: FAIL หลายเคส (หน้า `/design` ยังไม่มี จึงเป็น 404) เทสต์ที่ไม่ใช้ `/design` (skip link, no sideways scroll ของ `/`, not-found) ควรผ่านแล้ว

- [ ] **Step 3: เขียนหน้า `/design`**

สร้าง `src/app/design/page.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { BackButton, ChipLink } from "@/components/paper-ui";
import { Card, CardLink } from "@/components/card";
import { IconDisc, pillButton } from "@/components/pill-button";
import { Bone, EmptyState, LoadingStatus } from "@/components/states";
import { HouseTile, LinkTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { houseSigilSrc, houses } from "@/lib/data";
import { cn } from "@/lib/utils";

// A living style guide for the team. Internal, so its labels are English.
export const metadata = { title: "Design", robots: { index: false } };

const surfaces = ["bg-paper", "bg-cream", "bg-paper-soft"];
const inks = ["bg-ink", "bg-ink-soft", "bg-ink-muted", "bg-ink-faint"];
const lines = ["bg-line", "bg-line-strong"];
const accents = ["bg-sun", "bg-sun-ink", "bg-navy"];
const status = [
  "bg-green",
  "bg-green-ink",
  "bg-amber",
  "bg-amber-ink",
  "bg-blue-ink",
  "bg-danger",
  "bg-danger-ink",
  "bg-danger-tint",
];
const tints = ["bg-lavender", "bg-clover", "bg-forget", "bg-dandelion"];
const ledges = ["bg-ledge", "bg-ledge-2", "bg-ledge-warm", "bg-ledge-navy"];
const sizes = [
  ["text-caption", "caption 12"],
  ["text-body-sm", "body-sm 14"],
  ["text-body", "body 16"],
  ["text-lead", "lead 18"],
  ["text-title", "title 24"],
  ["text-heading", "heading 32"],
];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4">
      <h2 className="text-title">{title}</h2>
      {children}
    </section>
  );
}

function Swatches({ list }: { list: string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {list.map((cls) => (
        <li key={cls} className="grid gap-1.5 text-caption">
          <span
            className={cn(
              "block h-12 rounded-tile border border-line-strong",
              cls,
            )}
          />
          <span>{cls}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DesignPage() {
  const clover = houses[1];
  return (
    <div className="wrap grid gap-12 pt-6 pb-16 md:pt-10">
      <header className="flex items-center gap-4">
        <BackButton href="/" label="กลับหน้าแรก" />
        <h1 className="text-heading">Design system</h1>
      </header>

      <Group title="Colour (28 tokens)">
        <Swatches list={surfaces} />
        <Swatches list={inks} />
        <Swatches list={lines} />
        <Swatches list={accents} />
        <Swatches list={status} />
        <Swatches list={tints} />
        <Swatches list={ledges} />
      </Group>

      <Group title="Type scale">
        <ul className="grid gap-2">
          {sizes.map(([cls, label]) => (
            <li key={cls} className={cn(cls, "text-ink")}>
              {label}: พักเรื่องวุ่นวายไว้สักครู่ A little place to be you
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/"
            data-testid="primary-button"
            className={pillButton()}
          >
            Primary
          </Link>
          <Link href="/" className={pillButton({ variant: "secondary" })}>
            Secondary
            <IconDisc>↗</IconDisc>
          </Link>
          <ChipLink href="/">Chip link</ChipLink>
        </div>
      </Group>

      <Group title="Tiles">
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <TextTile>
            <h2 className="text-title">Text tile</h2>
            <p className="text-body text-ink-soft">
              Cream on a ledge: a heading, a line, one action.
            </p>
            <Link href="/" className={pillButton()}>
              Action
            </Link>
          </TextTile>
          <PatternTile
            data-testid="pattern-tile"
            className="grid min-h-[220px] place-items-center p-6"
            style={houseVars(clover)}
          >
            <Image
              src="/characters/06_INFP.png"
              alt="Kumo"
              width={180}
              height={180}
              className="h-auto w-[160px]"
            />
          </PatternTile>
        </div>
        <nav
          aria-label="Link tiles"
          className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
        >
          {houses.map((house, i) => (
            <LinkTile key={house.id} href="/" className={tints[i]}>
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={52}
                height={52}
                className="h-auto w-[52px]"
              />
              <span className="text-body font-bold">{house.name}</span>
              <span className="text-body-sm text-ink-muted">{house.thai}</span>
            </LinkTile>
          ))}
        </nav>
        <HouseTile style={houseVars(houses[0])} className="w-full">
          <h2 className="text-title text-(--house-ink)">House tile</h2>
          <p className="text-body text-(--house-ink)">{houses[0].description}</p>
        </HouseTile>
      </Group>

      <Group title="Cards">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-lead">Card</h3>
            <p className="text-body-sm">Information only, on a still ledge.</p>
          </Card>
          <CardLink href="/">
            <h3 className="text-lead">Card link</h3>
            <p className="text-body-sm">Rises on hover, sinks when pressed.</p>
          </CardLink>
        </div>
      </Group>

      <Group title="States">
        <div data-testid="loading-demo" className="grid gap-3">
          <LoadingStatus className="grid grid-cols-2 gap-3">
            <Bone className="h-24 rounded-card-sm" />
            <Bone className="h-24 rounded-card-sm" />
          </LoadingStatus>
        </div>
        <div className="rounded-card bg-cream">
          <EmptyState title="Empty state">A short, calm line that says what to do next.</EmptyState>
        </div>
      </Group>
    </div>
  );
}
```

หมายเหตุ: `tints[i]` เป็น string ตรงตัวในอาร์เรย์ (`bg-lavender` ฯลฯ) เพื่อให้ Tailwind เห็นคลาสตอน build จึงห้ามสร้างชื่อคลาสด้วยการต่อสตริง

- [ ] **Step 4: สคริปต์ถ่ายภาพ**

สร้าง `scripts/shoot.mjs`:

```js
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const label = process.argv[2] ?? "current";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const routes = ["/", "/design"];
const sizes = [
  { name: "m375", width: 375, height: 812 },
  { name: "d1280", width: 1280, height: 900 },
];

const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const size of sizes) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
    });
    const page = await context.newPage();
    for (const route of routes) {
      const dir = `test-results/shots/${label}`;
      await mkdir(dir, { recursive: true });
      const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
      await page.goto(base + route, { waitUntil: "networkidle" });
      await page.screenshot({ path: `${dir}/${name}-${size.name}.png`, fullPage: true });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(`shots saved in test-results/shots/${label}`);
```

- [ ] **Step 5: รันเทสต์ให้ผ่าน**

Run: `npm run typecheck && npm run check:design`
Expected: ผ่าน

Run: `npm test`
Expected: PASS ทั้ง 10 เทสต์ (Playwright จะเปิด dev server ที่พอร์ต 3100 เอง) ถ้าเทสต์ใดล้ม ให้รายงานข้อความตามจริงก่อนแก้ ห้ามผ่อนเงื่อนไขเทสต์ให้ผ่าน

- [ ] **Step 6: ตรวจภาพ**

Run (ขณะ `npm run dev -- --port 3100` เปิดอยู่ หรือรัน `npm run dev -- --port 3100` ในเทอร์มินัลอื่นก่อน): `npm run shoot -- foundation`
เปิด `test-results/shots/foundation/design-m375.png` และ `design-d1280.png` ตรวจ: (1) ปุ่มหลักเหลืองตัวหนังสืออ่านออกและไม่ตกบรรทัดที่ 375px, (2) กระเบื้องลายมีลายบ้านอ่อนๆ ตัวละครไม่ถูกตัด, (3) ช่องบ้าน 4 ช่องเรียง 2x2 บนมือถือ แถวเดียวบนเดสก์ท็อป, (4) bottom nav ไม่บังเนื้อหาท้ายหน้า (ฟุตเตอร์เว้นที่ไว้), (5) ตัวอย่างสีครบ 28 ช่อง

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Add /design style guide and foundation tests

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 7: เอกสาร และตรวจรวมเฟส 1

**Files:**
- Create: `DESIGN.md`, `PRODUCT.md`, `CLAUDE.md`, `AGENTS.md`, `README.md`

- [ ] **Step 1: `DESIGN.md`**

สร้าง `DESIGN.md`:

```markdown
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

| Role | Tokens |
| --- | --- |
| Surface | `bg-paper` (page), `bg-cream` (cards, hover surface), `bg-paper-soft` (fields, chips, picture placeholders) |
| Text | `text-ink`, `text-ink-soft`, `text-ink-muted`, `text-ink-faint` (not for essential text) |
| Lines | `border-line`, `border-line-strong` |
| Accent | `bg-sun` + `text-sun-ink` (the one accent), `bg-navy` (dark button) |
| Status | success `green` / `green-ink`; warning `amber` / `amber-ink`; info `blue-ink`; danger `danger` / `danger-ink` / `danger-tint` |
| Houses | tints `lavender`, `clover`, `forget`, `dandelion`; per-house `--band`, `--pattern`, `--house`, `--house-ink` from `houseVars()` |
| Ledges | `ledge`, `ledge-2` (default), `ledge-warm` (yellow button), `ledge-navy` |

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
`--pattern-opacity`. Never in cards, products, carts, forms or shelves. There are no wavy edges.

## Layout

`wrap` is the page column (`min(1040px, 100% - 40px)`). Breakpoints: `md` 768px is the main split;
extras `xs` 480px (`max-xs`), `split` 861px, `tiny` (360px and narrower). Any other breakpoint is
written in rem. Detail pages start with `page-top` and the icon-only `BackButton`.
z-index: navbar and bottom nav `z-50`, skip link `z-100`.

## Motion

State changes only: colour, shadow and a small lift, 160ms ease-out
(`--default-transition-duration`). No bounces, springs, parallax, loops or scroll reveals. Under
`prefers-reduced-motion` every transition is instant. The one exception planned is the home
character swap (GSAP, phase 2).

## States

Every page has loading (`Bone`, `LoadingStatus`), empty and error (`EmptyState`) states that are calm
and say what to do next.

## Checks

`npm run check:design` scans `src/` (except `components/ui/` and admin) and fails on: Tailwind default
text sizes, `text-[Npx]` under 48px, arbitrary radii, hex colours in class strings, Tailwind default
palette colours with a number (`bg-green-500`), and em dashes. Exceptions go in
`scripts/check-design.allow.json` with a reason. `npm run test:scripts` runs the rule tests.
```

- [ ] **Step 2: `PRODUCT.md`, `CLAUDE.md`, `AGENTS.md`, `README.md`**

สร้าง `PRODUCT.md`:

```markdown
# Product

## Platform

web

## Users

Character fans, teens to working adults, who mostly use the site on a phone. They take the quiz, find their character, share it, sign up, read contents and buy merch. A small admin team manages contents, the shop, members and discount codes.

## Product Purpose

Pawsons is a character webapp: a personality quiz, 16 characters in four houses, editorial contents, Coin rewards and a merch shop with Stripe checkout. Success is a visitor who finishes the quiz, shares the result, signs up, comes back, and buys merch.

## Positioning

The quiz matches each person to one of 16 characters and one of four houses. The character is the way in for everything else. Quiz results are playful content, not a validated personality assessment.

## Scope

This is the rebuild of the original webapp (see docs/superpowers/specs). The room and letters pages are out of v1.

## Principles

- The character is the way in.
- Mobile first: the main flows work on a phone with one hand.
- Playful but clear: friendly tone, plain Thai copy, no pressure to buy.
- Money is exact: prices, discounts and Coin are decided on the server and shown honestly.

## Accessibility

Aim for WCAG AA contrast and visible keyboard focus, respect `prefers-reduced-motion`, keep Thai text readable at small sizes, no text baked into images.
```

สร้าง `CLAUDE.md`:

```markdown
@AGENTS.md

# Pawsons (rebuild): project conventions

Read `DESIGN.md` for the design system and `docs/superpowers/specs/` for the design of this rebuild.

## Next.js 16

- Read `node_modules/next/dist/docs/` before using an API you are unsure of; this version differs from older training data.
- `params` / `searchParams` are Promises: `await` them.
- Mutations are Server Actions that check the user (or `isAdmin()`) first and finish with `revalidatePath`.

## Styling

- Tailwind v4 is the only styling system. `src/app/globals.css` is the one CSS file. Use the tokens in `DESIGN.md`; arbitrary values are for deliberate one-off shapes (and listed in `scripts/check-design.allow.json`).
- Reuse before writing: `pill-button.tsx`, `paper-ui.tsx`, `tiles.tsx`, `card.tsx`, `states.tsx`. Repeated class strings become a component or a constant beside it; `cn()` resolves overrides.
- Class-string constants that server components import must not live in a `"use client"` file.
- shadcn primitives live in `src/components/ui/` (style `base-nova`); add them with the shadcn CLI when a phase needs one.
- Icons: `@phosphor-icons/react` only. Fonts: FC Iconic Rounded (site), LINE Seed (admin only); do not add others.
- Motion: state changes only (see DESIGN.md).
- Copy shown to users is Thai. No em dashes in code or copy.

## Checks before finishing

```sh
npm run typecheck
npm run check:design
npm run test:scripts
npm run build
npm test        # starts its own dev server on :3100; needs Microsoft Edge
```
```

Run: `cp /c/Users/Pluem/Desktop/pawsons-webapp/AGENTS.md /c/Users/Pluem/Desktop/pawsons-webapp-next/AGENTS.md`

สร้าง `README.md`:

```markdown
# Pawsons (rebuild)

A little place to be you. Next.js 16, Tailwind v4, Supabase, Stripe.

```sh
npm install
npm run dev      # http://localhost:3000
```

See `DESIGN.md` for the design system (live example at `/design`) and `docs/superpowers/` for the spec and plans.
```

- [ ] **Step 3: ตรวจรวมเฟส 1**

Run: `npm run typecheck && npm run check:design && npm run test:scripts && npm run build`
Expected: ผ่านทั้งหมด

Run: `npm test`
Expected: PASS ทั้ง 10 เทสต์

Run: `grep -c "^  --color-" src/app/globals.css`
Expected: ตรวจกลุ่มสีของ Pawsons ตรงกับ 28 ตัวใน `@theme` (นับเฉพาะบล็อก `@theme` ที่ไม่ใช่ `@theme inline`; ตัวเลขรวมต้องเท่ากับ 28 + 19 ตัวแปรของ shadcn ใน `@theme inline` = 47 บรรทัดที่ขึ้นต้นด้วย `--color-`)

Run: `git status --short`
Expected: ไม่มีไฟล์ค้างนอกจากที่จะ commit ในขั้นถัดไป

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add design, product and project docs

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 5: รายงานผู้ใช้**

รายงาน: ผลคำสั่งทุกข้อ (ผ่าน/ไม่ผ่านตามจริง), ภาพหน้าจอ `test-results/shots/foundation/`, รายการ commit, และสิ่งที่ต้องทำต่อ (แผนเฟส 2: หน้าสาธารณะ)

---

## Self-Review

**Spec coverage (เฟส 1 ของสเปก):**
- โปรเจกต์ Next.js 16 + Tailwind v4 + ฟอนต์ + token ทั้งชุด: Task 1, 3 ✔
- `press`, `pattern-tile`, `wrap`: Task 3 ✔ (`page-top`, `focus-ink` รวมด้วย)
- ชิ้นส่วนร่วม (`pillButton`, `HouseTile`, การ์ด, `BackButton`): Task 4 ✔ (เพิ่ม `PatternTile`, `TextTile`, `LinkTile`, `ChipLink`)
- navbar/footer: Task 5 ✔ (ยังไม่มีปุ่มบัญชี รอเฟส 3)
- `check:design`: Task 2 ✔ (ตั้งแต่เฟส 1 ตามสเปก)
- `DESIGN.md`/`PRODUCT.md`/`CLAUDE.md`: Task 7 ✔
- Playwright: Task 6 ✔
- สถานะ loading/empty/error: Task 4-5 ✔ (กติกาข้อ 5 ของสเปก)
- shadcn: `components.json` พร้อม, primitives เพิ่มเมื่อต้องใช้ (บอกไว้ในขอบเขต)
- จบเมื่อ "หน้าตัวอย่างใช้ทุกชิ้นส่วนและ typecheck, build, check:design ผ่าน": Task 6-7 ✔

**Placeholder scan:** ไม่มี TBD ข้อความของหน้าแรกชั่วคราวเป็นข้อความจริง (เฟส 2 แทนที่) หมายเหตุท้าย Step 3 ของ Task 6 ระบุการแก้โค้ดตัวอย่างเล็กน้อย (`.replace` ที่ไม่มีผล, `!w-full`) ให้ผู้ทำแก้ตามนั้นก่อนรัน

**ความสอดคล้อง:** ชื่อ `houseVars`, `HouseTile`, `PatternTile`, `TextTile`, `LinkTile`, `Card`, `CardLink`, `pillButton`, `EmptyState`, `Bone`, `LoadingStatus` ใช้ตรงกันทุก task; `data-testid` ที่เทสต์ใช้ (`primary-button`, `pattern-tile`, `loading-demo`) มีในหน้า `/design`; ชื่อ navigation (`Main Navigation`, `Mobile Bottom Navigation`) ตรงกับเทสต์

**Review Focus:** ฟอนต์ (เทสต์ 1), กฎไม่จับผิด (Task 2), navbar/bottom nav และ 360px (เทสต์ 4-5), skip link (เทสต์ 6), reduced motion (เทสต์ 8), ลิงก์หน้ายังไม่มี (เทสต์ 9), ปุ่มตกบรรทัด (ภาพ Task 6 Step 6)
