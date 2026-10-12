# Design system Phase 1: ทำความสะอาด token Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ยุบ token สี/ขนาดตัวอักษร/เงา/รัศมีที่ซ้ำกัน, เพิ่มตัวตรวจอัตโนมัติ (`npm run check:design`) กันไม่ให้หลุดระบบ, และเขียน `DESIGN.md` ให้ตรงกับของจริง โดยหน้าตาเว็บเปลี่ยนน้อยที่สุด

**Architecture:** ตัวตรวจเป็นสคริปต์ Node ล้วน (ไม่เพิ่ม dependency) แยกกฎไว้ใน `scripts/lib/design-rules.mjs` ทดสอบด้วย `node:test` การยุบ token ทำด้วยสคริปต์เปลี่ยนชื่อ (`scripts/rename-tokens.mjs`) ที่แทนที่ชื่อ utility ทั่ว `src/` แล้วค่อยลบ token ออกจาก `globals.css` ทุกขั้นตรวจด้วย grep, `typecheck`, `build` และภาพหน้าจอจาก `scripts/shoot.mjs`

**Tech Stack:** Next.js 16, Tailwind v4 (`@theme` ใน `src/app/globals.css`), Playwright (Edge), Node `node:test`

**Spec:** [docs/superpowers/specs/2026-10-12-redesign-simple-clean-design.md](../specs/2026-10-12-redesign-simple-clean-design.md) (เฟส 1)

## ขอบเขตของแผนนี้

แผนนี้ครอบคลุม **เฟส 1 เท่านั้น** เฟส 2 (admin), เฟส 3 (หน้าฝั่งลูกค้า รวมการลดแถบหยัก/ลายดูเดิล) และเฟส 4 (ตรวจรวม) จะเขียนเป็นแผนแยกหลังเฟส 1 เสร็จ เพราะรายละเอียดของหน้าขึ้นกับ token ใหม่ ซึ่งสเปกอนุญาตไว้ (ย้ายการลดแถบหยัก/ลายดูเดิลไปอยู่เฟส 3 เพราะต้องตัดสินเป็นหน้าๆ)

**จุดที่ต่างจากสเปกโดยตั้งใจ** (เพื่อลดการเปลี่ยนที่ไม่จำเป็น):
- สถานะ success/info ใช้ชื่อเดิม `green`, `green-ink`, `blue-ink` ไม่เปลี่ยนชื่อ (ใช้ 32/13/2 จุด) ระบุบทบาทใน `DESIGN.md` แทน
- เงา ledge แบบตายตัวเก็บ 2 ขนาด (`shadow-ledge` ใช้ 9 จุด, `shadow-ledge-sm` 8 จุด) และ `shadow-ledge-pressed` (2 จุด) เพราะใช้งานจริงแล้ว ส่วน `press`/`press-card` ปรับขนาดผ่าน `--depth` อยู่แล้ว
- สีแถบ `band-*` ถูกแทนด้วยสีบ้าน (`forget`, `dandelion`, `lavender`, `clover`) ซึ่งอ่อนกว่าเดิมเล็กน้อย

## Global Constraints

- Tailwind v4 เป็นระบบ styling เดียว ไม่เพิ่มไฟล์ CSS ใหม่ ไม่เพิ่ม dependency (ข้อความในสเปก: "ไม่เพิ่ม dependency")
- ขนาดตัวอักษรใหม่ต้องอยู่ในกลุ่ม `font-size` ของ `src/lib/utils.ts` ไม่งั้น `cn()` จะมองเป็นสี
- ข้อความภาษาไทย, URL, schema, logic Stripe/Coin/ส่วนลด ห้ามเปลี่ยน
- `src/components/ui/**` และ admin (`src/app/admin/**`, `src/components/admin-*`) ไม่ถูกแตะในเฟสนี้ และไม่ถูกตัวตรวจสแกน
- ก่อนลบ token ใดต้อง grep แล้วต้องไม่เหลือผู้ใช้
- คำสั่งตรวจก่อนจบแต่ละ task: `npm run typecheck`
- คำสั่งตรวจก่อนจบเฟส: `npm run typecheck`, `npm run build`, `npm test` (ต้องเปิดเซิร์ฟเวอร์ที่ :3000 และมี Microsoft Edge)
- ข้อความ commit ต้องลงท้ายด้วย `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`

## Review Focus

- ไฟล์ใน `src/components/ui/` ที่ใช้ `text-sm` ต้องไม่ถูกตัวตรวจจับ (ถ้าจับ ตัวตรวจใช้ไม่ได้) มีเทสต์ใน Task 1
- `text-body-sm`, `text-body-lg` ต้องไม่ถูกกฎ `off-scale-text` จับผิด (regex ใกล้เคียงกัน) มีเทสต์ใน Task 1
- ชื่อ token ที่ขึ้นต้นเหมือนกัน (`gold` กับ `gold-ink`, `amber` กับ `amber-soft`) ต้องไม่ถูกแทนที่ทับกัน มีเทสต์ใน Task 2
- ค่าที่ใช้ผ่าน `var(--color-xxx)` ในค่า arbitrary (เช่น `shadow-[0_2px_0_var(--color-gold)]`) ต้องถูกแทนที่ด้วย มีเทสต์ใน Task 2
- ขนาดตัวอักษร display (`text-[88px]`) ต้องผ่านตัวตรวจ ส่วน `text-[11px]` ต้องไม่ผ่าน มีเทสต์ใน Task 1
- ภาพหน้าจอก่อน/หลังของหน้าสำคัญต้องไม่พังที่ 375px (ตัวอักษรล้น, สีอ่านไม่ออก) ตรวจใน Task 3, 4 และ 5

## โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `scripts/shoot.mjs` (ใหม่) | ถ่ายภาพหน้าจอหลายหน้า ที่ 375px และ 1280px เก็บไว้ใน `test-results/shots/<label>/` |
| `scripts/lib/design-rules.mjs` (ใหม่) | กฎตรวจ: `findViolations(source, file)` และ `isExempt(file)` |
| `scripts/design-rules.test.mjs` (ใหม่) | เทสต์ของกฎด้วย `node:test` |
| `scripts/check-design.mjs` (ใหม่) | CLI เดินสแกน `src/` ใช้ตัวกฎ แล้วออกด้วยรหัส 1 ถ้ามีข้อผิดพลาด |
| `scripts/check-design.allow.json` (ใหม่) | รายการยกเว้นพร้อมเหตุผล |
| `scripts/lib/rename-tokens.mjs` (ใหม่) | ฟังก์ชัน `rewriteTokens(source, map)` |
| `scripts/rename-tokens.test.mjs` (ใหม่) | เทสต์ของการเปลี่ยนชื่อ |
| `scripts/rename-tokens.mjs` (ใหม่) | CLI รับ map แล้วแก้ไฟล์ใน `src/` |
| `package.json` | เพิ่มสคริปต์ `check:design`, `test:scripts`, `shoot` |
| `src/app/globals.css` | ลบ token ที่ยุบ |
| `src/lib/utils.ts` | อัปเดตรายชื่อขนาดตัวอักษรและรัศมี |
| `DESIGN.md`, `CLAUDE.md` | เขียนให้ตรงกับระบบใหม่ |

---

### Task 1: ตัวตรวจ design (กฎ + เทสต์ + CLI)

**Files:**
- Create: `scripts/lib/design-rules.mjs`
- Create: `scripts/design-rules.test.mjs`
- Create: `scripts/check-design.mjs`
- Create: `scripts/check-design.allow.json`
- Modify: `package.json` (บล็อก `scripts`)

**Interfaces:**
- Produces: `findViolations(source: string, file: string): Violation[]` โดย `Violation = { file: string; line: number; rule: string; text: string }`; `isExempt(file: string): boolean`; `removedColors`, `removedTextSizes`, `removedRadii`, `removedShadows` (อาร์เรย์ชื่อ, เริ่มว่าง กรอกใน Task 3-5); npm scripts `check:design`, `test:scripts`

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
  assert.deepEqual(rules('<p className="text-body-sm text-body-lg text-caption">'), []);
  assert.deepEqual(rules('<p className="context-lg">'), []);
});

test("flags small arbitrary text sizes but not display sizes", () => {
  assert.deepEqual(rules('<p className="text-[11px]">'), ["arbitrary-text-px"]);
  assert.deepEqual(rules('<p className="text-[47px]">'), ["arbitrary-text-px"]);
  assert.deepEqual(rules('<p className="text-[88px] text-[48px]">'), []);
});

test("flags arbitrary radius", () => {
  assert.deepEqual(rules('<i className="rounded-[10px]">'), ["arbitrary-radius"]);
  assert.deepEqual(rules('<i className="rounded-t-[10px]">'), ["arbitrary-radius"]);
  assert.deepEqual(rules('<i className="rounded-card rounded-full">'), []);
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

test("ui folder, admin pages and admin components are exempt", () => {
  assert.equal(isExempt("src/components/ui/button.tsx"), true);
  assert.equal(isExempt("src/app/admin/page.tsx"), true);
  assert.equal(isExempt("src/components/admin-metric.tsx"), true);
  assert.equal(isExempt("src/components/post-card.tsx"), false);
  assert.equal(isExempt("src\\components\\ui\\button.tsx"), true);
});

test("reports the line number and matched text", () => {
  const v = findViolations("a\n<p className=\"text-sm\">\n", "x.tsx");
  assert.deepEqual(v, [{ file: "x.tsx", line: 2, rule: "off-scale-text", text: "text-sm" }]);
});
```

- [ ] **Step 2: รันเทสต์ให้เห็นว่าล้มเหลว**

Run: `node --test scripts/design-rules.test.mjs`
Expected: FAIL (`Cannot find module .../design-rules.mjs`)

- [ ] **Step 3: เขียนกฎขั้นต่ำให้เทสต์ผ่าน**

สร้าง `scripts/lib/design-rules.mjs`:

```js
// Rules that keep the customer side on the design tokens in globals.css.
// The names below grow as tokens are merged away (see the Phase 1 plan);
// once a name is listed, using it again is an error.
export const removedColors = [];
export const removedTextSizes = [];
export const removedRadii = [];
export const removedShadows = [];

const utilityPrefix =
  "bg|text|border|ring|shadow|fill|stroke|from|to|via|outline|divide|decoration|accent|caret";

const alt = (names) => names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");

export function buildRules() {
  const rules = [
    {
      id: "off-scale-text",
      re: /(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g,
    },
    {
      id: "arbitrary-text-px",
      // Display sizes (48px and up) may stay arbitrary.
      re: /(?<![\w-])text-\[(?:[0-9]|[1-3][0-9]|4[0-7])(?:\.\d+)?px\]/g,
    },
    {
      id: "arbitrary-radius",
      re: /(?<![\w-])rounded(?:-[a-z]{1,2})?-\[[^\]]+\]/g,
    },
    {
      id: "arbitrary-hex",
      // Only Tailwind arbitrary values (`bg-[...]`, `mask-[...]`). Pure #000 and
      // #fff in masks and colour mixes are fine, and JS colour arrays such as
      // ["#ffc3a0"] are not class strings.
      re: /(?<=-)\[[^\]\s]*#(?!(?:000|fff)(?![0-9a-zA-Z]))[0-9a-fA-F]{3,8}(?![0-9a-zA-Z])[^\]]*\]/g,
    },
  ];
  if (removedColors.length) {
    const names = alt(removedColors);
    rules.push({
      id: "removed-color",
      re: new RegExp(
        `(?<![\\w-])(?:${utilityPrefix})-(?:${names})(?![\\w-])|--color-(?:${names})(?![\\w-])`,
        "g",
      ),
    });
  }
  if (removedTextSizes.length) {
    rules.push({
      id: "removed-text-size",
      re: new RegExp(`(?<![\\w-])text-(?:${alt(removedTextSizes)})(?![\\w-])`, "g"),
    });
  }
  if (removedRadii.length) {
    rules.push({
      id: "removed-radius",
      re: new RegExp(`(?<![\\w-])rounded(?:-[a-z]{1,2})?-(?:${alt(removedRadii)})(?![\\w-])`, "g"),
    });
  }
  if (removedShadows.length) {
    rules.push({
      id: "removed-shadow",
      re: new RegExp(`(?<![\\w-])shadow-(?:${alt(removedShadows)})(?![\\w-])`, "g"),
    });
  }
  return rules;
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
Expected: PASS ทุกเคส (7 tests)

- [ ] **Step 5: เขียน CLI และรายการยกเว้น**

สร้าง `scripts/check-design.mjs`:

```js
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { findViolations, isExempt } from "./lib/design-rules.mjs";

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

สร้าง `scripts/check-design.allow.json`:

```json
[
  {
    "file": "src/app/houses/page.tsx",
    "rule": "arbitrary-radius",
    "reason": "cream arch shape, one deliberate form"
  },
  {
    "file": "src/app/houses/[house]/house-detail.tsx",
    "rule": "arbitrary-radius",
    "reason": "cream arch shape, one deliberate form"
  },
  {
    "file": "src/components/paper-ui.tsx",
    "rule": "arbitrary-radius",
    "reason": "cream arch shape, one deliberate form"
  },
  {
    "file": "src/components/profile-ui.ts",
    "rule": "arbitrary-radius",
    "reason": "cream arch shape, one deliberate form"
  },
  {
    "file": "src/components/profile-ui.ts",
    "rule": "arbitrary-text-px",
    "reason": "tokenised in Phase 3 (profile-ui task), then this entry is removed"
  },
  {
    "file": "src/app/letters/page.tsx",
    "rule": "arbitrary-hex",
    "reason": "paper-white radial glow"
  },
  {
    "file": "src/components/pill-button.tsx",
    "rule": "arbitrary-hex",
    "reason": "brand rainbow gradient on the gradient pill"
  },
  {
    "file": "src/components/quiz.tsx",
    "rule": "arbitrary-hex",
    "reason": "clover tint gradients on the quiz cards"
  }
]
```

แก้ `package.json` เพิ่มสามบรรทัดใน `scripts` (ต่อจาก `"audit"`):

```json
    "check:design": "node scripts/check-design.mjs",
    "test:scripts": "node --test scripts/design-rules.test.mjs scripts/rename-tokens.test.mjs",
    "shoot": "node scripts/shoot.mjs",
```

(ยังไม่มี `rename-tokens.test.mjs` จนถึง Task 2 ดังนั้นตอนนี้ให้ใช้ `node --test scripts/design-rules.test.mjs` โดยตรง)

- [ ] **Step 6: รันตัวตรวจกับโค้ดจริง**

Run: `npm run check:design`
Expected: `check:design ok` (ตรวจแล้วกับโค้ดจริง: ที่เหลือคือซุ้มโค้งในรายการยกเว้น, `profile-ui.ts` ที่มี `text-[Npx]` 6 จุดซึ่งยกเว้นไว้ชั่วคราวจนถึงเฟส 3, และกราเดียนต์ใน `pill-button`, `quiz`, `letters` ที่ยกเว้นไว้; `#000` ในมาสก์และอาร์เรย์สีของ `room-themes.ts` ไม่ถูกจับ) ถ้ามีรายการหลุดออกมานอกจากนี้ ให้แก้โค้ดตามรายการนั้น หรือเพิ่มเข้า allow พร้อมเหตุผลถ้าเป็นรูปทรงที่ตั้งใจ

- [ ] **Step 7: Commit**

```bash
git add scripts/lib/design-rules.mjs scripts/design-rules.test.mjs scripts/check-design.mjs scripts/check-design.allow.json package.json
git commit -m "Add check:design script for design token rules

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 2: สคริปต์เปลี่ยนชื่อ token และสคริปต์ถ่ายภาพ

**Files:**
- Create: `scripts/lib/rename-tokens.mjs`
- Create: `scripts/rename-tokens.test.mjs`
- Create: `scripts/rename-tokens.mjs`
- Create: `scripts/shoot.mjs`
- Modify: `package.json` (`test:scripts` ใช้ได้เต็มแล้ว)

**Interfaces:**
- Consumes: ไม่มี
- Produces: `rewriteTokens(source: string, map: Record<string,string>): string` (แทนที่ `<variants>:<prefix>-<from>` เป็น `...-<to>` และ `--color-<from>` เป็น `--color-<to>` โดยไม่ทับชื่อที่ขึ้นต้นเหมือนกัน); CLI `node scripts/rename-tokens.mjs <map.json>`; CLI `npm run shoot -- <label>`

- [ ] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `scripts/rename-tokens.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { rewriteTokens } from "./lib/rename-tokens.mjs";

test("renames utilities including variants and opacity", () => {
  const out = rewriteTokens('<i className="hover:bg-field bg-field/50 md:text-gold-ink">', {
    field: "paper-soft",
    "gold-ink": "sun-ink",
  });
  assert.equal(out, '<i className="hover:bg-paper-soft bg-paper-soft/50 md:text-sun-ink">');
});

test("renames css variables inside arbitrary values", () => {
  const out = rewriteTokens("shadow-[0_2px_0_var(--color-gold)] [--ledge:var(--color-ledge-sun)]", {
    gold: "ledge-warm",
    "ledge-sun": "ledge-warm",
  });
  assert.equal(out, "shadow-[0_2px_0_var(--color-ledge-warm)] [--ledge:var(--color-ledge-warm)]");
});

test("does not touch longer names that start with the same word", () => {
  const out = rewriteTokens("text-gold-ink bg-amber-soft text-amber-ink", {
    gold: "ledge-warm",
    amber: "warning",
  });
  assert.equal(out, "text-gold-ink bg-amber-soft text-amber-ink");
});

test("renames text sizes and radii", () => {
  const out = rewriteTokens("text-small rounded-panel shadow-float", {
    small: "body-sm",
    panel: "card",
    float: "card",
  });
  assert.equal(out, "text-body-sm rounded-card shadow-card");
});

test("leaves unrelated classes alone", () => {
  const src = "text-ink bg-cream context-small";
  assert.equal(rewriteTokens(src, { small: "body-sm" }), src);
});
```

- [ ] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `node --test scripts/rename-tokens.test.mjs`
Expected: FAIL (`Cannot find module .../rename-tokens.mjs`)

- [ ] **Step 3: เขียนฟังก์ชัน**

สร้าง `scripts/lib/rename-tokens.mjs`:

```js
const prefixes =
  "bg|text|border|ring|shadow|fill|stroke|from|to|via|outline|divide|decoration|accent|caret|rounded|rounded-[a-z]{1,2}";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Rename design tokens in class strings and css variables. A name only
// matches whole: `gold` never touches `gold-ink`.
export function rewriteTokens(source, map) {
  let out = source;
  for (const [from, to] of Object.entries(map)) {
    const utility = new RegExp(
      `(?<![\\w-])((?:[\\w-]+:)*)(${prefixes})-${esc(from)}(?![\\w-])`,
      "g",
    );
    const variable = new RegExp(`--color-${esc(from)}(?![\\w-])`, "g");
    out = out.replace(utility, `$1$2-${to}`).replace(variable, `--color-${to}`);
  }
  return out;
}
```

- [ ] **Step 4: รันเทสต์ให้ผ่าน**

Run: `node --test scripts/rename-tokens.test.mjs`
Expected: PASS (5 tests). ถ้าเคส "ไม่ทับชื่อยาว" ล้ม ให้ตรวจ lookahead `(?![\w-])` ว่ายังอยู่

- [ ] **Step 5: เขียน CLI และสคริปต์ถ่ายภาพ**

สร้าง `scripts/rename-tokens.mjs`:

```js
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { rewriteTokens } from "./lib/rename-tokens.mjs";

const mapFile = process.argv[2];
if (!mapFile) {
  console.error("usage: node scripts/rename-tokens.mjs <map.json>");
  process.exit(2);
}
const map = JSON.parse(await readFile(mapFile, "utf8"));

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) yield full;
  }
}

let changed = 0;
for await (const file of walk("src")) {
  const before = await readFile(file, "utf8");
  const after = rewriteTokens(before, map);
  if (after !== before) {
    await writeFile(file, after);
    changed += 1;
    console.log("updated", file.replaceAll("\\", "/"));
  }
}
console.log(`${changed} file(s) updated`);
```

สคริปต์นี้แก้เฉพาะ `.ts/.tsx` ส่วน `globals.css` ให้แก้ด้วยมือในแต่ละ task (เพราะต้องลบนิยาม token)

สร้าง `scripts/shoot.mjs`:

```js
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const label = process.argv[2] ?? "current";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const routes = ["/", "/characters", "/houses", "/contents", "/shop", "/quiz", "/letters"];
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

- [ ] **Step 6: ถ่ายภาพฐาน (ก่อนแก้ token)**

เปิดเซิร์ฟเวอร์ (`npm run dev` ในเทอร์มินัลอื่น) แล้วรัน:

Run: `npm run shoot -- before`
Expected: `shots saved in test-results/shots/before` และมีไฟล์ `home-m375.png`, `home-d1280.png`, ... รวม 14 ไฟล์

- [ ] **Step 7: Commit**

```bash
git add scripts/lib/rename-tokens.mjs scripts/rename-tokens.test.mjs scripts/rename-tokens.mjs scripts/shoot.mjs
git commit -m "Add token rename and screenshot scripts

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

(โฟลเดอร์ `test-results/` ไม่ต้อง commit ตรวจ `.gitignore` ว่ามีอยู่ ถ้าไม่มีให้เพิ่มบรรทัด `test-results/`)

---

### Task 3: ยุบขนาดตัวอักษรเหลือ 6 ขนาด

**Files:**
- Create: `scripts/maps/text-sizes.json` (ชั่วคราว ลบทีหลังได้ หรือเก็บไว้เป็นบันทึก)
- Modify: `src/app/globals.css` (บล็อก `--text-*` บรรทัด ~120-133)
- Modify: `src/lib/utils.ts`
- Modify: `scripts/lib/design-rules.mjs` (`removedTextSizes`)
- Modify: ไฟล์ใน `src/` ที่ใช้ขนาดเก่า (ผ่านสคริปต์)

**Interfaces:**
- Consumes: `rewriteTokens` จาก Task 2
- Produces: สเกลสุดท้าย `caption 12, body-sm 14, body 16, lead 18, title 24, heading 32` (+ `clamp()` สำหรับหัวข้อ display)

การแปลง (จำนวนที่ใช้ในปัจจุบัน): `micro` 11px (13) เป็น `caption`; `small` 13px (54) เป็น `body-sm`; `body-lg` 16px (40) เป็น `body`; `title-sm` 20px (10) เป็น `lead`; `heading-sm` 28px (15) เป็น `title`; `heading-lg` 36px (3) เป็น `heading` ส่วน `body` เดิม 15px (22 จุด) ไม่ต้องแก้โค้ด แต่จะกลายเป็น 16px ตามนิยามใหม่

- [ ] **Step 1: สร้าง map**

สร้าง `scripts/maps/text-sizes.json`:

```json
{
  "micro": "caption",
  "small": "body-sm",
  "body-lg": "body",
  "title-sm": "lead",
  "heading-sm": "title",
  "heading-lg": "heading"
}
```

- [ ] **Step 2: ลงทะเบียนขนาดที่ถูกลบให้ตัวตรวจ (เทสต์ก่อน)**

เพิ่มในท้าย `scripts/design-rules.test.mjs`:

```js
test("flags text sizes that were merged away", () => {
  assert.deepEqual(rules('<p className="text-small">'), ["removed-text-size"]);
  assert.deepEqual(rules('<p className="text-body-lg md:text-micro">'), [
    "removed-text-size",
    "removed-text-size",
  ]);
  assert.deepEqual(rules('<p className="text-body text-body-sm">'), []);
});
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: FAIL (กฎ `removed-text-size` ยังไม่ทำงานเพราะรายการว่าง)

แก้ `scripts/lib/design-rules.mjs` บรรทัด `removedTextSizes`:

```js
export const removedTextSizes = [
  "micro",
  "small",
  "body-lg",
  "title-sm",
  "heading-sm",
  "heading-lg",
];
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: PASS

- [ ] **Step 3: ดูรายการที่จะถูกแก้ แล้วรันสคริปต์**

Run: `npm run check:design`
Expected: FAIL แสดงรายการ `removed-text-size` (ประมาณ 135 จุด) นี่คือรายการที่จะแก้

Run: `node scripts/rename-tokens.mjs scripts/maps/text-sizes.json`
Expected: แสดง `updated src/...` หลายไฟล์ และ `N file(s) updated`

Run: `npm run check:design`
Expected: `check:design ok`

- [ ] **Step 4: อัปเดตนิยามใน globals.css และ utils.ts**

ใน `src/app/globals.css` แทนบล็อกขนาดตัวอักษร (ตั้งแต่คอมเมนต์ `/* Type scale ...` ถึง `--text-heading-lg: 36px;`) ด้วย:

```css
  /* Type scale for fixed-size text. None of these set a line-height; the
     page's inherited one stays. Fluid headlines keep clamp() values. */
  --text-caption: 12px;
  --text-body-sm: 14px;
  --text-body: 16px;
  --text-lead: 18px;
  --text-title: 24px;
  --text-heading: 32px;
```

แทนที่ไฟล์ `src/lib/utils.ts` ทั้งไฟล์ด้วย:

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
      rounded: [{ rounded: ["tile", "card-sm", "card", "panel"] }],
      "rounded-t": [{ "rounded-t": ["tile", "card-sm", "card", "panel"] }],
      "rounded-l": [{ "rounded-l": ["tile", "card-sm", "card", "panel"] }],
    },
  },
});
```

(รัศมีจะถูกแก้ใน Task 5)

- [ ] **Step 5: ตรวจว่าไม่เหลือผู้ใช้ และสร้างได้**

Run: `grep -rnE "text-(micro|small|body-lg|title-sm|heading-sm|heading-lg)([^a-z0-9-]|$)|--text-(micro|small|body-lg|title-sm|heading-sm|heading-lg)" src`
Expected: ไม่มีผลลัพธ์ (ถ้าเหลือ ให้แก้ด้วยมือ เช่นในค่า arbitrary ที่สคริปต์ไม่รู้จัก)

Run: `npm run typecheck`
Expected: ผ่าน

Run: `npm run build`
Expected: build สำเร็จ

- [ ] **Step 6: ตรวจภาพที่ 375px**

Run: `npm run shoot -- text` (เซิร์ฟเวอร์ dev ต้องรีสตาร์ทหลังแก้ `globals.css` ถ้า HMR ไม่ทัน)
เปิดภาพ `test-results/shots/text/home-m375.png`, `shop-m375.png`, `contents-m375.png` เทียบกับ `before/` ตรวจว่า: ตัวอักษรไม่ล้นกล่อง, หัวข้อไม่ตกบรรทัดแปลกๆ, ปุ่มไม่ล้น ถ้าตรงไหนพัง (เช่นการ์ดที่ตัวอักษรหัวข้อ 28px เป็น 24px ดูเล็กเกินไป) ให้แก้เฉพาะจุดนั้นเป็น `text-heading` แล้วเก็บเหตุผลไว้ในข้อความ commit

- [ ] **Step 7: Commit**

```bash
git add scripts/maps/text-sizes.json scripts/design-rules.test.mjs scripts/lib/design-rules.mjs src
git commit -m "Merge text sizes into a six-step scale

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 4: ยุบสีที่ซ้ำกัน

**Files:**
- Create: `scripts/maps/colors.json`
- Modify: `src/app/globals.css` (บล็อก `@theme` สี บรรทัด ~61-111)
- Modify: `scripts/lib/design-rules.mjs` (`removedColors`)
- Modify: ไฟล์ใน `src/` (ผ่านสคริปต์) และ `src/components/stories-magazine.tsx` (ตรวจสีแถบ)

**Interfaces:**
- Consumes: `rewriteTokens` (Task 2)
- Produces: ชุดสีสุดท้าย (ดูตารางด้านล่าง) ที่ Task 6 จะเขียนลง `DESIGN.md`

ตารางการยุบ (จำนวนที่ใช้จากการ grep): 

| เดิม | เป็น | เหตุผล |
| --- | --- | --- |
| `field` (7) | `paper-soft` | ช่องกรอก/ชิปใช้พื้นรองตัวเดียวกัน |
| `paper-lift` (4) | `cream` | พื้นตอน hover ใช้ครีมที่สว่างกว่า |
| `outline` (5) | `line-strong` | ขอบบางบนชิปครีม |
| `gold-ink` (6) | `sun-ink` | ตัวอักษรบนพื้นเหลือง |
| `gold` (6) | `ledge-warm` | ใช้เป็น ledge ใต้ปุ่มเหลือง |
| `ledge-sun` (3) | `ledge-warm` | ledge เหลืองมีตัวเดียว |
| `ledge-ink` (2) | `ledge` | ปุ่มดำใช้ ledge ปกติ |
| `ledge-lilac` (2) | `ledge` | ปุ่มรุ้งใช้ ledge ปกติ |
| `amber-soft` (3) | `amber` | ป้ายเตือนสีเดียว |
| `heart` (2) | `danger` | ป้ายหัวใจใช้สีแดงของระบบ |
| `band-sky` (2) | `forget` | แถบใช้สีบ้านแทน |
| `band-sun` (3) | `dandelion` | " |
| `band-lilac` (2) | `lavender` | " |
| `band-mint` (2) | `clover` | " |

ชื่อที่เก็บไว้: `paper`, `cream`, `paper-soft`, `ink`, `ink-soft`, `ink-muted`, `ink-faint`, `line`, `line-strong`, `sun`, `sun-ink`, `navy`, `green`, `green-ink`, `amber`, `amber-ink`, `blue-ink`, `danger`, `danger-ink`, `danger-tint`, `clover`, `lavender`, `forget`, `dandelion`, `ledge`, `ledge-2`, `ledge-warm`, `ledge-navy` (28 ตัว)

- [ ] **Step 1: สร้าง map** (เรียงให้ชื่อยาวมาก่อน กันการทับ)

สร้าง `scripts/maps/colors.json`:

```json
{
  "gold-ink": "sun-ink",
  "gold": "ledge-warm",
  "field": "paper-soft",
  "paper-lift": "cream",
  "outline": "line-strong",
  "ledge-sun": "ledge-warm",
  "ledge-ink": "ledge",
  "ledge-lilac": "ledge",
  "amber-soft": "amber",
  "heart": "danger",
  "band-sky": "forget",
  "band-sun": "dandelion",
  "band-lilac": "lavender",
  "band-mint": "clover"
}
```

- [ ] **Step 2: ลงทะเบียนให้ตัวตรวจ (เทสต์ก่อน)**

เพิ่มใน `scripts/design-rules.test.mjs`:

```js
test("flags colours that were merged away", () => {
  assert.deepEqual(rules('<i className="bg-field hover:text-gold-ink">'), [
    "removed-color",
    "removed-color",
  ]);
  assert.deepEqual(rules("shadow-[0_2px_0_var(--color-gold)]"), ["removed-color"]);
  assert.deepEqual(rules('<i className="bg-paper-soft text-sun-ink text-amber-ink">'), []);
});
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: FAIL

ใน `scripts/lib/design-rules.mjs` แก้:

```js
export const removedColors = [
  "gold-ink",
  "gold",
  "field",
  "paper-lift",
  "outline",
  "ledge-sun",
  "ledge-ink",
  "ledge-lilac",
  "amber-soft",
  "heart",
  "band-sky",
  "band-sun",
  "band-lilac",
  "band-mint",
];
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: PASS (ถ้าเคส `shadow-[0_2px_0_var(--color-gold)]` ไม่ผ่าน ตรวจว่าส่วน `--color-` ในนิพจน์ของกฎ `removed-color` ใช้ `(?![\w-])` แล้ว)

- [ ] **Step 3: รันสคริปต์เปลี่ยนชื่อ**

Run: `node scripts/rename-tokens.mjs scripts/maps/colors.json`
Expected: แสดงไฟล์ที่ถูกแก้ (คาดว่า ~20 ไฟล์ เช่น `contents/page.tsx`, `shop/page.tsx`, `filter-sheet.tsx`, `quiz.tsx`, `search-field.tsx`, `shop/cart.tsx`, `stories-magazine.tsx`, `explore-destinations.tsx`)

Run: `npm run check:design`
Expected: `check:design ok`

- [ ] **Step 4: ลบนิยาม token ออกจาก globals.css**

ใน `src/app/globals.css` บล็อก `@theme` ลบบรรทัดเหล่านี้: `--color-gold`, `--color-gold-ink`, `--color-field`, `--color-outline`, `--color-paper-lift`, `--color-amber-soft`, `--color-heart`, `--color-band-sky`, `--color-band-sun`, `--color-band-lilac`, `--color-band-mint`, `--color-ledge-sun`, `--color-ledge-ink`, `--color-ledge-lilac` พร้อมคอมเมนต์ของกลุ่ม "Fields and outlines", "Page band colours" และแก้คอมเมนต์ "Brand accents" / "Status" ให้ตรงของจริง ผลลัพธ์ของกลุ่มสีควรเป็น:

```css
  /* Paper and ink */
  --color-paper: #f7f5ee;
  --color-cream: #fffdf9;
  --color-paper-soft: #f2efe7;
  --color-ink: #181818;
  --color-ink-soft: #2a2a2a;
  --color-ink-muted: rgb(24 24 24 / 0.62);
  --color-ink-faint: rgb(24 24 24 / 0.42);
  --color-line: rgb(24 24 24 / 0.08);
  --color-line-strong: rgb(24 24 24 / 0.16);

  /* Brand accents: sun is the one accent; navy is the dark button. */
  --color-sun: #ffdf42;
  --color-sun-ink: #523908;
  --color-navy: #142d3b;

  /* Status: green = success, amber = warning (stock, pending),
     blue = info (preparing), danger = errors and sign out. */
  --color-green: #3d7f58;
  --color-green-ink: #2f5d3e;
  --color-amber: #e0a52b;
  --color-amber-ink: #8a600a;
  --color-blue-ink: #2f5f8a;
  --color-danger: #b54744;
  --color-danger-ink: #8e3431;
  --color-danger-tint: #fbefec;

  /* Ledges: the solid bands under cards and buttons (see `press`). */
  --color-ledge: #d7d3cc;
  --color-ledge-2: #e6e1d8;
  --color-ledge-warm: #e2d3a4;
  --color-ledge-navy: #0a1a23;
```

กลุ่ม `House tints` (`clover`, `lavender`, `forget`, `dandelion`) คงเดิม

- [ ] **Step 5: ตรวจว่าไม่เหลือผู้ใช้ และสร้างได้**

Run: `grep -rnE "(color-|[a-z]-)(gold|field|outline|paper-lift|amber-soft|heart|band-sky|band-sun|band-lilac|band-mint|ledge-sun|ledge-ink|ledge-lilac)([^a-z0-9-]|$)" src | grep -v "ledge-sun-"`
Expected: ไม่มีผลลัพธ์ (ระวังคำที่บังเอิญตรง เช่น `outline-none` ซึ่งไม่ใช่ token ให้ดูทีละบรรทัดแล้วข้ามได้)

Run: `npm run typecheck`
Expected: ผ่าน

Run: `npm run build`
Expected: สำเร็จ

- [ ] **Step 6: ตรวจภาพ**

Run: `npm run shoot -- colors`
เปิดเทียบกับ `before/`: `contents-m375.png` (ชิป active ควรยังเหลืองมีเงาอุ่นใต้), `shop-m375.png` (ชิปตัวกรอง), `home-m375.png` (แถบ explore เป็นสีบ้านอ่อนลง), `quiz-m375.png` ถ้าแถบสี `stories-magazine` อ่อนจนลายดูเดิลเด่นเกินไป ให้ลดการใช้ลายในแผนเฟส 3 ไม่ต้องย้อนกลับที่นี่

- [ ] **Step 7: Commit**

```bash
git add scripts/maps/colors.json scripts/design-rules.test.mjs scripts/lib/design-rules.mjs src
git commit -m "Merge duplicate colour tokens (45 to 28)

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 5: ยุบเงาและรัศมี

**Files:**
- Create: `scripts/maps/shape.json`
- Modify: `src/app/globals.css` (`--shadow-float`, `--radius-panel`)
- Modify: `src/lib/utils.ts`
- Modify: `scripts/lib/design-rules.mjs` (`removedRadii`, `removedShadows`)
- Modify: ไฟล์ใน `src/` (ผ่านสคริปต์)

**Interfaces:**
- Consumes: `rewriteTokens` (Task 2)
- Produces: รัศมี `tile 14 / card-sm 22 / card 28 / full`; เงา `soft`, `card`, `ledge`, `ledge-sm`, `ledge-pressed`

- [ ] **Step 1: สร้าง map**

สร้าง `scripts/maps/shape.json`:

```json
{
  "panel": "card",
  "float": "card"
}
```

(`panel` ใช้กับ `rounded-panel` และ `float` ใช้กับ `shadow-float` เท่านั้น รูปแบบ `rounded-t-panel`, `rounded-l-panel` ก็ถูกจับด้วยคำนำหน้า `rounded-[a-z]{1,2}`) ระวัง: map นี้ใช้กับคำนำหน้าทุกแบบ จึงต้องแน่ใจว่าไม่มี `bg-panel` หรือ `text-float` ที่เป็นอย่างอื่น ตรวจด้วย:

Run: `grep -rnE "(bg|text|border|ring|from|to)-(panel|float)([^a-z0-9-]|$)" src`
Expected: ไม่มีผลลัพธ์

- [ ] **Step 2: ลงทะเบียนให้ตัวตรวจ (เทสต์ก่อน)**

เพิ่มใน `scripts/design-rules.test.mjs`:

```js
test("flags radius and shadow tokens that were merged away", () => {
  assert.deepEqual(rules('<i className="rounded-panel rounded-t-panel">'), [
    "removed-radius",
    "removed-radius",
  ]);
  assert.deepEqual(rules('<i className="shadow-float shadow-card">'), ["removed-shadow"]);
});
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: FAIL

แก้ `scripts/lib/design-rules.mjs`:

```js
export const removedRadii = ["panel"];
export const removedShadows = ["float"];
```

Run: `node --test scripts/design-rules.test.mjs`
Expected: PASS

- [ ] **Step 3: รันสคริปต์ แล้วลบนิยาม**

Run: `node scripts/rename-tokens.mjs scripts/maps/shape.json`
Expected: แสดงไฟล์ที่แก้ (ใช้ `rounded-panel` 6 จุด, `shadow-float` 2 จุด)

ใน `src/app/globals.css` ลบ `--radius-panel: 36px;` และ `--shadow-float: ...` (สองบรรทัดของค่า) และแก้คอมเมนต์รัศมีเป็น:

```css
  /* Corner radii: inner tiles and pictures, small and large cards. Pills
     and circles use rounded-full. */
  --radius-tile: 14px;
  --radius-card-sm: 22px;
  --radius-card: 28px;
```

ใน `src/lib/utils.ts` เปลี่ยนสามบรรทัดรัศมีเป็น:

```ts
      rounded: [{ rounded: ["tile", "card-sm", "card"] }],
      "rounded-t": [{ "rounded-t": ["tile", "card-sm", "card"] }],
      "rounded-l": [{ "rounded-l": ["tile", "card-sm", "card"] }],
```

- [ ] **Step 4: ตรวจ**

Run: `grep -rnE "rounded(-[a-z]{1,2})?-panel|shadow-float|--radius-panel|--shadow-float" src`
Expected: ไม่มีผลลัพธ์

Run: `npm run check:design`
Expected: `check:design ok`

Run: `npm run typecheck`
Expected: ผ่าน

- [ ] **Step 5: ย้ายกราเดียนต์สีเขียนตรงไปไว้ในตัวแปร (ทำให้กฎ arbitrary-hex ไม่ต้องยกเว้น)**

ใน `src/app/globals.css` ใน `:root { ... }` ก่อน `color-scheme: light;` เพิ่ม:

```css
  /* Brand rainbow on the gradient pill, and the clover wash on quiz cards. */
  --rainbow: linear-gradient(
    90deg,
    #f7cac9,
    #dec2e6,
    #92a8d1,
    #a3d9c9,
    #f5df4d,
    #f7cac9
  );
```

ใน `src/components/pill-button.tsx` บรรทัดที่ 22 เปลี่ยน `bg-[linear-gradient(90deg,#f7cac9,#dec2e6,#92a8d1,#a3d9c9,#f5df4d,#f7cac9)]` เป็น `bg-(image:--rainbow)` แล้วลบรายการ `src/components/pill-button.tsx` ออกจาก `scripts/check-design.allow.json`

(กราเดียนต์ของ `quiz.tsx` และ `letters/page.tsx` คงอยู่ในรายการยกเว้น เพราะเป็นพื้นหลังเฉพาะจุดและจะทบทวนในเฟส 3)

Run: `npm run check:design`
Expected: `check:design ok`

Run: `npm run build`
Expected: สำเร็จ

- [ ] **Step 6: ตรวจภาพและ Commit**

Run: `npm run shoot -- shape`
เปิด `home-d1280.png`, `shop-m375.png` ตรวจว่าปุ่มรุ้ง (กราเดียนต์) ยังแสดงถูก และการ์ดใหญ่ที่เคยโค้ง 36px ดูโอเค

```bash
git add scripts/maps/shape.json scripts/design-rules.test.mjs scripts/lib/design-rules.mjs scripts/check-design.allow.json src
git commit -m "Merge panel radius and float shadow into card

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 6: เขียน DESIGN.md และ CLAUDE.md ให้ตรงกับระบบใหม่ แล้วตรวจรวมเฟส 1

**Files:**
- Modify: `DESIGN.md` (ส่วน Colour, Shape, Ledges and shadows, Typography, เพิ่มส่วน Checks)
- Modify: `CLAUDE.md` (บรรทัด Tokens, Font sizes, Checks before finishing)

**Interfaces:**
- Consumes: ชุด token สุดท้ายจาก Task 3-5

- [ ] **Step 1: อัปเดตส่วน Colour ใน DESIGN.md**

แทนตารางสีทั้งหมดด้วย:

```markdown
| Role | Tokens |
| --- | --- |
| Surface | `bg-paper` (page), `bg-cream` (cards, hover surface), `bg-paper-soft` (fields, chips, picture placeholders) |
| Text | `text-ink`, `text-ink-soft`, `text-ink-muted`, `text-ink-faint` |
| Lines | `border-line`, `border-line-strong` (thin ring on cream chips) |
| Accent | `bg-sun` + `text-sun-ink` (the one accent), `bg-navy` (dark button) |
| Status | success `text-green` / `text-green-ink`; warning `bg-amber` / `text-amber-ink` (stock, pending); info `text-blue-ink`; danger `text-danger` / `text-danger-ink` / `bg-danger-tint` (errors, sign out) |
| Houses | tints `bg-clover`, `bg-lavender`, `bg-forget`, `bg-dandelion`; per-house `--house`, `--house-ink`, `--band` set by `houseVars()`. Bands use the house tint. |
| Ledges | `--color-ledge`, `--color-ledge-2` (default), `--color-ledge-warm` (yellow buttons and chips), `--color-ledge-navy` (navy buttons) |

28 colour tokens in all. Before adding one, check that no existing role fits.
```

- [ ] **Step 2: อัปเดตส่วน Shape, Ledges และ Typography**

ใน Shape เปลี่ยนเป็น: radius scale `tile` 14px, `card-sm` 22px, `card` 28px, pills/วงกลม `rounded-full` (ไม่มี `panel` แล้ว) ส่วนรูปซุ้มครีมใช้ `rounded-[48%_48%_16px_16px]` เป็นรูปทรงพิเศษที่อยู่ในรายการยกเว้น

ใน Ledges and shadows: `shadow-soft` (ยกเล็กน้อย), `shadow-card` (ยกลอยกว่า), `shadow-ledge` (การ์ดนิ่ง), `shadow-ledge-sm` (ปุ่มนิ่ง), `shadow-ledge-pressed`; ปุ่มและการ์ดที่กดได้ใช้ `press`/`press-card` ปรับขนาดด้วย `--depth`

ใน Typography แทนรายการขนาดด้วย: `text-caption` 12, `text-body-sm` 14, `text-body` 16, `text-lead` 18, `text-title` 24, `text-heading` 32 และหัวข้อ display ใช้ `clamp()` หรือขนาด arbitrary ตั้งแต่ 48px ขึ้นไป ห้ามใช้ `text-sm` ฯลฯ และ `text-[Npx]` ต่ำกว่า 48px ขนาดใหม่ต้องเพิ่มใน `src/lib/utils.ts` ด้วย

- [ ] **Step 3: เพิ่มส่วน Checks ท้าย DESIGN.md**

```markdown
## Checks

`npm run check:design` scans `src/` (except `components/ui/` and admin) and
fails on: Tailwind default text sizes, `text-[Npx]` under 48px, arbitrary
radii and hex colours in class strings, and any token listed as removed in
`scripts/lib/design-rules.mjs`. Deliberate exceptions go in
`scripts/check-design.allow.json` with a reason. `npm run test:scripts` runs
the rule tests.
```

- [ ] **Step 4: อัปเดต CLAUDE.md**

ในส่วน Styling แก้บรรทัด Tokens ให้ตรงกับตารางสีข้างบนและเอา `shadow-float`, `rounded-panel`, `bg-forget|...` ที่ไม่ถูกต้องออก (ชื่อสีบ้านคงอยู่), แก้บรรทัด Font sizes เป็น `text-caption|body-sm|body|lead|title|heading` (12/14/16/18/24/32px), และในส่วน "Checks before finishing" เพิ่ม `npm run check:design` ต่อจาก `npm run typecheck`

- [ ] **Step 5: ตรวจรวมเฟส 1**

Run: `npm run test:scripts`
Expected: PASS ทุกเคส

Run: `npm run check:design`
Expected: `check:design ok`

Run: `npm run typecheck`
Expected: ผ่าน

Run: `npm run build`
Expected: สำเร็จ

Run (เซิร์ฟเวอร์ :3000 เปิดอยู่): `npm test`
Expected: เทสต์ Playwright ผ่านทั้งหมด (เทสต์ใช้ role/ชื่อ ไม่อ้างอิง class จึงไม่ควรได้รับผลกระทบ) ถ้ามีเทสต์ล้ม ให้รายงานข้อความผิดพลาดตามจริงก่อนแก้

Run: `grep -c "^  --color-" src/app/globals.css`
Expected: ตัวเลขใกล้ 28 + 24 (ตัวแปรของ shadcn ใน `@theme inline`) ตรวจว่ากลุ่มสีของ Pawsons ตรงตามตาราง

- [ ] **Step 6: Commit**

```bash
git add DESIGN.md CLAUDE.md
git commit -m "Rewrite DESIGN.md and CLAUDE.md for the merged tokens

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

## Self-Review

**Spec coverage (เฟส 1):**
- สีเหลือชุดเล็กตามบทบาท: Task 4 (45 เป็น 28 ตัว, ต่างจากเป้า ~25 เล็กน้อยเพราะเก็บ `green`/`blue-ink`/`ledge-navy` ที่ใช้อยู่) ✔
- ลดเงา/ledge: Task 5 (`float` ถูกยุบ; ledge 2 ขนาดคงไว้ ระบุไว้ในหัวแผน) ✔
- รัศมี: Task 5 (`panel` ถูกยุบ; รัศมีกำหนดเอง 15 จุด: 11 อยู่ใน `ui/` ที่ถูกยกเว้น, 3 เป็นซุ้มที่ยกเว้น) ✔
- ตัวอักษร 7 บทบาท (6 ขนาด + display): Task 3 ✔
- `text-[Npx]` 6 จุด: ที่ฝั่งลูกค้าเป็นขนาด display 48 ขึ้นไป (5 จุด) ผ่านกฎ ส่วน 1 จุดอยู่ใน admin (นอกขอบเขต) ✔
- กฎอัตโนมัติ: Task 1 (ใช้สคริปต์ Node ไม่ใช่ ESLint เพราะโปรเจกต์ไม่มี ESLint และสเปกระบุ "หรือสคริปต์") ✔
- เขียน `DESIGN.md`/`CLAUDE.md`: Task 6 ✔
- ลดแถบหยัก/ลายดูเดิล: ย้ายไปแผนเฟส 3 (ระบุไว้ในหัวแผน) ⚠ ตั้งใจ

**Placeholder scan:** ไม่มี TBD; ขั้นที่ต้องดูภาพ (Step 6 ของ Task 3-5) ระบุไฟล์ที่ต้องเปิดและสิ่งที่ต้องตรวจ

**Type/ชื่อสอดคล้อง:** `findViolations`, `isExempt`, `rewriteTokens`, `removedColors/TextSizes/Radii/Shadows` ตรงกันทุก task; ชื่อ token สุดท้ายตรงกับตารางใน Task 4 และ Task 6

**Review Focus:** ครอบคลุมใน Task 1 (ui ต้องไม่ถูกจับ, `text-body-sm` ไม่ถูกจับ, display ผ่าน), Task 2 (ชื่อยาวไม่ทับ, `var(--color-…)`), Task 3-5 (ภาพที่ 375px)
