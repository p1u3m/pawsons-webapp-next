# Pawsons rebuild Phase 2: หน้าสาธารณะ (ไม่ใช้ฐานข้อมูล) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **สถานะ: เสร็จแล้ว (บันทึกการทำงาน)** ส่วนควิซในแผนนี้ (12 ข้อ ฉากเล่าเรื่อง `quiz-steps.ts` ข้อเลือกคำ) ถูกแทนด้วยควิซ 7 ข้อที่แก้ได้ที่ `src/lib/quiz-config.ts` และการ์ดแชร์ถูกวาดใหม่ที่ `src/components/share/draw-story-card.ts` ดูโค้ดและ DESIGN.md เป็นหลัก

**Goal:** สร้างหน้าแรก, `/characters`, `/characters/[type]`, `/houses`, `/houses/[house]`, `/quiz`, `/results/[type]`, `/share/[type]` (การ์ดแชร์ PNG 1080x1920) ด้วย design system ของเฟส 1 ให้ทำควิซจนได้ผลและดาวน์โหลดการ์ดได้

**Architecture:** ข้อมูลตัวละคร ควิซ และการคำนวณผลอยู่ใน `src/lib/data.ts` (ฟังก์ชันล้วน ทดสอบได้โดยไม่เปิดเบราว์เซอร์) เนื้อหาละเอียดของตัวละครและบ้านอยู่ใน `src/lib/character-details.json` อ่านผ่าน `src/lib/details.ts` หน้าเป็น Server Components ทั้งหมด ยกเว้นสามชิ้นที่ต้องมี state: `HeroChibis` (GSAP), `Quiz`, `ShareCard` ใช้ชิ้นส่วนร่วมของเฟส 1 (`TextTile`, `PatternTile`, `HouseTile`, `LinkTile`, `Card`, `pillButton`, `ChipLink`, `BackButton`) ไม่เพิ่ม token ใหม่

**Tech Stack:** Next.js 16, React 19, Tailwind v4, `gsap` (เพิ่มใหม่ ใช้เฉพาะ `HeroChibis` ตามสเปก), Playwright (Edge, พอร์ต 3100)

**Spec:** [docs/superpowers/specs/2026-10-12-pawsons-rebuild-design.md](../specs/2026-10-12-pawsons-rebuild-design.md) (เฟส 2)

**เว็บเดิมเป็นแหล่งอ้างอิง:** `C:\Users\Pluem\Desktop\pawsons-webapp` (อ่านและคัดลอกเฉพาะไฟล์ที่ระบุ ห้ามแก้)

## ขอบเขตและการตัดสินใจ

**ทำ:** 8 เส้นทางข้างบน, `error`/`not-found` ที่มีแล้ว, เทสต์ครบ

**ไม่ทำใน เฟสนี้ (ตัดสินแล้ว):**
- แกลเลอรีภาพในหน้าตัวละคร (`reference/extra`, 64 ไฟล์ 140MB หนักเกินเก็บใน git รอผู้ใช้ตัดสินเรื่องที่เก็บรูป)
- เพลงคลอควิซ (`quiz-bgm.mp3`) และปุ่มเปิดปิดเพลง
- การ์ด "เลือกเป็นเพื่อนในห้อง" ในหน้าผลลัพธ์ (ผูกกับ `/room` ที่ตัดออก และบัญชี เฟส 3)
- เรื่องราวจำลองของบ้าน (`house-details.ts` ในเว็บเดิมเขียนไว้ว่า illustrative) หน้าบ้านใช้เนื้อหาจริงจาก `character-details.json` แทน
- ตราบ้านใช้ `sigils/*.svg` ที่มีแล้วจากเฟส 1 (ไม่คัดลอก `crests/*.png`)
- ลิงก์ไป `/contents` และ `/shop` ใส่ไว้แล้ว แต่หน้าจริงมาเฟส 3-4 ตอนนี้ไปหน้า not-found ที่ใช้งานได้

**ช่องล่างหน้าแรก:** ใช้ค่าตั้งต้น 4 ปลายทาง (Characters, Four Houses, Little Stories, Bring a friend home) ตามที่สเปกกำหนดไว้ถ้าผู้ใช้ไม่เลือกอย่างอื่น

**หัวข้อภาษาอังกฤษที่คงไว้ (เสียงแบรนด์เดิม):** `A little place to be you.` และ `You feel like {ชื่อ}.` ข้อความอื่นเป็นภาษาไทย

## Global Constraints

- ทุกข้อของ Global Constraints ในแผนเฟส 1 ยังใช้ (Tailwind v4 ไฟล์ CSS เดียว, ขนาดตัวอักษร `text-caption|body-sm|body|lead|title|heading` หรือ `clamp()`, รัศมี `rounded-tile|card-sm|card|full`, ห้าม hex ใน class, ห้าม em dash, ปุ่มหลักมีแบบเดียว `pillButton()`, การเคลื่อนไหว 160ms ease-out, z-index เฉพาะชั้นระบบ)
- ลายบ้าน (`pattern-tile`) ได้จุดเดียวต่อหน้าจอ: ช่องตัวละครหน้าแรก, ภาพเหมือนในหัวหน้าตัวละคร, ภาพตราในหัวหน้าบ้าน, ภาพในหน้าผลลัพธ์ ห้ามในการ์ด รายการ ฟอร์ม
- ไม่มีขอบคลื่น ไม่มี gradient บนพื้นผิว (ใช้สีบ้านแบน `--band` จาก `houseVars()`)
- ปุ่ม/ลิงก์กดได้ต้องสูงอย่างน้อย 44px (`min-h-11`)
- ชื่อตัวละคร ชื่อบ้าน ใส่ `lang="en"` ในที่ที่เป็นหัวข้อ
- `params` และ `searchParams` ของ Next 16 เป็น Promise: ต้อง `await`
- ห้ามแก้เว็บเดิม ห้ามใส่คีย์หรือรหัสผ่านลงไฟล์
- ข้อความ commit ลงท้ายด้วย `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
- ตรวจก่อนจบแต่ละ task: `npm run typecheck && npm run check:design`
- รัน Playwright ตอนไม่มี dev server อื่นใช้พอร์ต 3100 อยู่ (หยุด preview ก่อน)

## Review Focus

- slug ที่ไม่มีจริง (`/characters/zzz`, `/houses/zzz`, `/results/zzz`, `/share/zzz`) ต้องไปหน้า not-found ที่ใช้งานได้ ไม่ใช่ error 500: เทสต์ใน Task 2, 3, 6
- ควิซ: ข้ามคำถามไม่ได้ (ปุ่ม "ข้อต่อไป" ปิดจนกว่าจะตอบ), ย้อนกลับแล้วคำตอบเดิมยังอยู่, ค่า `?vibe=` ที่ไม่อยู่ในรายการต้องไม่ถูกแสดง: เทสต์ใน Task 5, 6
- `HeroChibis` ต้องสลับตัวละครจริง ไม่มีช่องว่าง ไม่มี error ในคอนโซลเมื่อเปลี่ยนหน้าไป-กลับ และใช้ได้ภายใต้ `prefers-reduced-motion`: เทสต์ใน Task 4
- การ์ดแชร์ต้องเป็น PNG ขนาด 1080x1920 พอดี ชื่อไฟล์ถูก และแสดงข้อความภาษาไทยเมื่อสร้างไม่สำเร็จ: เทสต์ใน Task 6
- ทุกเส้นทางใหม่ ที่ 320px ไม่มีเลื่อนข้าง และมี `h1` เพียงตัวเดียว: เทสต์ใน Task 7
- ตัวละครทั้ง 16 ต้องได้ผลที่ถูกเมื่อตอบครบทุกแบบ (รวมกรณีเสมอกันไม่ได้): เทสต์ใน Task 1

## โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `src/lib/data.ts` (แก้) | เพิ่ม `characters`, `Character`, `getCharacter`, `questions`, `calculateType` |
| `src/lib/details.ts` | `getCharacterDetail`, `getHouseDetail` อ่านจาก JSON |
| `src/lib/character-details.json` | เนื้อหาละเอียดของตัวละคร 16 ตัวและบ้าน 4 หลัง (คัดลอกจากเว็บเดิม) |
| `src/lib/quiz-steps.ts` | `QUIZ_STEPS`, `SCENE_PROGRESS`, `VIBES`, `isVibe` |
| `src/components/character-ui.tsx` | `characterHref`, `CharacterTile`, `FriendFace`, `Keywords` |
| `src/components/hero-chibis.tsx` | ตัวละคร 4 ตัวสลับด้วย GSAP (Client) |
| `src/components/quiz.tsx` | ควิซ (Client) |
| `src/components/share-card.tsx` | สร้างและดาวน์โหลดการ์ดแชร์ (Client) |
| `src/app/page.tsx` (เขียนใหม่) | หน้าแรก |
| `src/app/characters/page.tsx`, `src/app/characters/[type]/page.tsx` | รายการและรายละเอียดตัวละคร |
| `src/app/houses/page.tsx`, `src/app/houses/[house]/page.tsx` | รายการและรายละเอียดบ้าน |
| `src/app/quiz/page.tsx`, `src/app/results/[type]/page.tsx`, `src/app/share/[type]/page.tsx` | ควิซ ผลลัพธ์ แชร์ |
| `tests/data.spec.ts`, `tests/characters.spec.ts`, `tests/houses.spec.ts`, `tests/home.spec.ts`, `tests/quiz.spec.ts`, `tests/share.spec.ts`, `tests/routes.spec.ts` | เทสต์ |

---

### Task 1: ข้อมูล ควิซ และ assets (TDD)

**Files:**
- Create: `src/lib/details.ts`, `src/lib/quiz-steps.ts`, `src/lib/character-details.json`, `tests/data.spec.ts`
- Modify: `src/lib/data.ts` (ต่อท้าย), `package.json` (เพิ่ม `gsap`)
- Create (คัดลอก): `public/characters/*.png` (16), `public/characters/faces/*.png` (16), `public/characters/reference/chibis/*.webp` (16)

**Interfaces:**
- Produces: `characters: Character[]` (`type`, `name`, `tagline`, `description`, `house: House`, `image`), `getCharacter(type: string): Character | undefined` (ไม่สนตัวพิมพ์), `questions` (12 ข้อ `{ text, options: [string, string], values: [string, string] }`), `calculateType(answers: number[]): string` (โยน Error ถ้าไม่ครบ 12 หรือมีค่านอก 0/1), `getCharacterDetail(type)`, `getHouseDetail(houseId)`, `QUIZ_STEPS`, `SCENE_PROGRESS`, `VIBES`, `isVibe(v: string | undefined): v is string`

- [x] **Step 1: คัดลอก assets และข้อมูล แล้วติดตั้ง gsap**

Run:
```bash
OLD=/c/Users/Pluem/Desktop/pawsons-webapp
NEW=/c/Users/Pluem/Desktop/pawsons-webapp-next
mkdir -p $NEW/public/characters/faces $NEW/public/characters/reference/chibis
cp $OLD/public/characters/[0-9]*.png $NEW/public/characters/
cp $OLD/public/characters/faces/*.png $NEW/public/characters/faces/
cp $OLD/public/characters/reference/chibis/*.webp $NEW/public/characters/reference/chibis/
cp $OLD/src/lib/character-details.json $NEW/src/lib/character-details.json
cd $NEW && npm install gsap
ls public/characters | wc -l; ls public/characters/reference/chibis | wc -l; grep -c $'\u2014' src/lib/character-details.json
```
Expected: `public/characters` นับได้ 18 (16 รูป + โฟลเดอร์ `faces` และ `reference`), chibis 16, และจำนวนบรรทัดที่มี em dash ไม่เป็นศูนย์ (ต้องแก้ในขั้นถัดไป) `gsap` ถูกเพิ่มใน `package.json`

แทน em dash ในไฟล์ JSON ด้วยขีดกลาง:
```bash
node -e 'const fs=require("fs");const p="src/lib/character-details.json";fs.writeFileSync(p,fs.readFileSync(p,"utf8").replaceAll("\u2014","-"))'
grep -c $'\u2014' src/lib/character-details.json
```
Expected: `0`

- [x] **Step 2: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/data.spec.ts`:

```ts
import { existsSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { calculateType, characters, getCharacter, houses, questions } from "../src/lib/data";
import { getCharacterDetail, getHouseDetail } from "../src/lib/details";
import { QUIZ_STEPS, VIBES, isVibe } from "../src/lib/quiz-steps";

const pub = (p: string) => existsSync(path.join(process.cwd(), "public", p));

test("16 characters, four per house, in MBTI order of the original", () => {
  expect(characters).toHaveLength(16);
  for (const house of houses) {
    expect(characters.filter((c) => c.house.id === house.id)).toHaveLength(4);
  }
  expect(characters[5]).toMatchObject({ type: "INFP", name: "Kumo" });
  expect(new Set(characters.map((c) => c.type)).size).toBe(16);
});

test("getCharacter ignores case and rejects unknown types", () => {
  expect(getCharacter("infp")?.name).toBe("Kumo");
  expect(getCharacter("INFP")?.name).toBe("Kumo");
  expect(getCharacter("zzzz")).toBeUndefined();
});

test("every character and house has its images and details", () => {
  for (const c of characters) {
    expect(pub(c.image), c.image).toBe(true);
    expect(pub(`characters/faces/${c.type}.png`), `face ${c.type}`).toBe(true);
    expect(pub(`characters/reference/chibis/${c.type}.webp`), `chibi ${c.type}`).toBe(true);
    const d = getCharacterDetail(c.type);
    expect(d.char, c.type).toBe(c.name);
    expect(d.keywords.length, c.type).toBeGreaterThan(0);
  }
  for (const h of houses) {
    expect(pub(`houses/${h.sigil}`), h.sigil).toBe(true);
    expect(pub(`patterns/house-${h.id}.svg`), h.id).toBe(true);
    expect(getHouseDetail(h.id).keywords.length, h.id).toBeGreaterThan(0);
  }
});

test("12 questions: 3 per dimension, two options each", () => {
  expect(questions).toHaveLength(12);
  for (const q of questions) expect(q.options).toHaveLength(2);
  const dims = ["EI", "SN", "TF", "JP"];
  for (const dim of dims) {
    const count = questions.filter((q) => dim.includes(q.values[0])).length;
    expect(count, dim).toBe(3);
  }
});

test("majority scoring reaches every character and rejects bad input", () => {
  for (const c of characters) {
    const choices = [
      c.type[0] === "I" ? 1 : 0,
      c.type[1] === "N" ? 1 : 0,
      c.type[2] === "F" ? 1 : 0,
      c.type[3] === "P" ? 1 : 0,
    ];
    const answers = choices.flatMap((a) => [a, a]).concat(choices);
    expect(calculateType(answers)).toBe(c.type);
    for (let d = 0; d < 4; d++) {
      // One dissenting answer never flips a dimension, two always do.
      const one = [...answers];
      one[d * 2] = 1 - choices[d];
      expect(calculateType(one)).toBe(c.type);
      const two = [...one];
      two[d * 2 + 1] = 1 - choices[d];
      expect(calculateType(two)).not.toBe(c.type);
    }
  }
  expect(() => calculateType([0, 1])).toThrow();
  expect(() => calculateType(Array(12).fill(2))).toThrow();
});

test("quiz steps: 12 questions once each, four scenes, one vibe question", () => {
  const asked = QUIZ_STEPS.flatMap((s) => (s.kind === "question" ? [s.questionIndex] : []));
  expect(asked).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  expect(QUIZ_STEPS.filter((s) => s.kind === "scene")).toHaveLength(4);
  expect(QUIZ_STEPS.filter((s) => s.kind === "special-vibe")).toHaveLength(1);
  expect(QUIZ_STEPS.at(-1)?.kind).toBe("scene");
  expect(VIBES).toHaveLength(10);
  expect(isVibe("สบาย")).toBe(true);
  expect(isVibe("<script>")).toBe(false);
  expect(isVibe(undefined)).toBe(false);
});
```

- [x] **Step 3: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test tests/data.spec.ts`
Expected: FAIL (หา `characters` / `../src/lib/details` ไม่เจอ)

- [x] **Step 4: เขียนข้อมูล**

ต่อท้าย `src/lib/data.ts` (ต่อจาก `houseBackground`; ข้อมูลตัวละครและคำถามคัดลอกตรงตัวจากเว็บเดิม):

```ts
const entries = [
  ["INTJ", "Caine", "นักวางแผนที่มีโลกเล็ก ๆ ของตัวเอง", "แม้จะดูเงียบ ๆ แต่ในหัวมีเรื่องน่าสนใจเกิดขึ้นเสมอ"],
  ["INTP", "Mavis", "เพื่อนช่างสงสัย", "ชอบเก็บคำถามเล็ก ๆ ไปคิดต่อในมุมที่สบายใจ"],
  ["ENTJ", "Conrad", "คนที่คอยพาเราไปข้างหน้า", "มองเห็นความเป็นไปได้ และอยากชวนทุกคนเติบโตไปด้วยกัน"],
  ["ENTP", "Felix", "นักคิดนอกกรอบ", "ทุกบทสนทนาคือประตูสู่ไอเดียใหม่ ๆ"],
  ["INFJ", "Luna", "ผู้ฟังที่เข้าใจหัวใจ", "มองเห็นความหมายในสิ่งที่คนอื่นอาจมองข้าม"],
  ["INFP", "Kumo", "นักฝันใจนุ่มฟู", "มีความสุขกับเรื่องเล็ก ๆ และเชื่อว่าความอ่อนโยนเปลี่ยนโลกได้"],
  ["ENFJ", "Alfred", "เพื่อนที่คอยส่งกำลังใจ", "อยากให้ทุกคนรู้ว่าตัวเองมีคุณค่าในแบบที่เป็น"],
  ["ENFP", "Penny", "ประกายสดใสในวันธรรมดา", "พร้อมชวนเพื่อนออกไปพบความเป็นไปได้ใหม่เสมอ"],
  ["ISTJ", "Henry", "ความสบายใจที่ไว้ใจได้", "ค่อย ๆ ดูแลทุกอย่างด้วยความตั้งใจในแบบของตัวเอง"],
  ["ISFJ", "Charlotte", "ผู้ดูแลความสุขเล็ก ๆ", "จำรายละเอียดของคนรอบตัวได้ และใส่ใจโดยไม่ต้องเอ่ยคำ"],
  ["ESTJ", "Aalto", "คนเก่งที่พึ่งพาได้", "ชอบทำให้เรื่องยุ่ง ๆ กลายเป็นเรื่องที่ทุกคนจัดการได้"],
  ["ESFJ", "Julian", "เจ้าบ้านแสนอบอุ่น", "ความสุขคือการได้เห็นคนรอบตัวรู้สึกเหมือนอยู่บ้าน"],
  ["ISTP", "Jax", "นักลองผู้รักอิสระ", "ปล่อยให้การลงมือทำพาไปเจอคำตอบทีละนิด"],
  ["ISFP", "Wendy", "ศิลปินของช่วงเวลาเล็ก ๆ", "เก็บความสวยงามระหว่างทางไว้ในหัวใจเสมอ"],
  ["ESTP", "Axel", "เพื่อนร่วมผจญภัย", "พร้อมลองสิ่งใหม่ และทำให้วันนี้มีเรื่องให้ยิ้ม"],
  ["ESFP", "Hanni", "รอยยิ้มของวงเพื่อน", "อยู่กับปัจจุบัน และแบ่งปันความสุขอย่างเป็นธรรมชาติ"],
] as const;

export const characters = entries.map(([type, name, tagline, description], i) => ({
  type,
  name,
  tagline,
  description,
  house: houses[Math.floor(i / 4)],
  image: `/characters/${String(i + 1).padStart(2, "0")}_${type}.png`,
}));

export type Character = (typeof characters)[number];

export function getCharacter(type: string) {
  return characters.find((c) => c.type === type.toUpperCase());
}

// Each dimension has three questions, so every set of answers has a clear majority.
// Questions 0-7 are two per dimension in the order E/I, S/N, T/F, J/P; 8-11 are the third of each.
export const questions = [
  { text: "วันว่างที่ไม่มีแผน คุณอยากใช้เวลายังไง?", options: ["ออกไปเจอเพื่อน เติมพลังด้วยบทสนทนา", "อยู่ในมุมโปรด เติมพลังให้ตัวเอง"], values: ["E", "I"] },
  { text: "เมื่อเจอเพื่อนกลุ่มใหม่ คุณมักจะ…", options: ["เริ่มทักทาย แล้วค่อยทำความรู้จัก", "ฟังสักหน่อย แล้วค่อยเปิดใจ"], values: ["E", "I"] },
  { text: "เวลาเดินเล่น คุณมักสะดุดตากับอะไร?", options: ["รายละเอียดเล็ก ๆ ที่อยู่ตรงหน้า", "จินตนาการว่าเส้นทางนี้จะพาไปไหน"], values: ["S", "N"] },
  { text: "ถ้าจะลองทำอะไรใหม่ คุณชอบเริ่มจาก…", options: ["ตัวอย่างที่เห็นภาพและลองทำตามได้", "ไอเดียและความเป็นไปได้หลาย ๆ แบบ"], values: ["S", "N"] },
  { text: "เมื่อเพื่อนมีเรื่องหนักใจ คุณจะ…", options: ["ช่วยคิดหาวิธีแก้ปัญหาไปด้วยกัน", "ฟังและอยู่ข้าง ๆ ความรู้สึกของเขา"], values: ["T", "F"] },
  { text: "เวลาต้องเลือกเรื่องสำคัญ คุณให้น้ำหนักกับ…", options: ["เหตุผลและสิ่งที่น่าจะได้ผล", "ความรู้สึกและผลต่อคนรอบตัว"], values: ["T", "F"] },
  { text: "ทริปในฝันของคุณน่าจะเป็นแบบไหน?", options: ["มีแผนสบาย ๆ รู้ว่าจะไปไหน", "ไปตามใจ แล้วพบอะไรใหม่ระหว่างทาง"], values: ["J", "P"] },
  { text: "เมื่อมีสิ่งที่อยากทำ คุณมักจะ…", options: ["จัดเวลาไว้ แล้วค่อย ๆ ทำให้เสร็จ", "รอจังหวะที่ใช่ แล้วทำตามแรงบันดาลใจ"], values: ["J", "P"] },
  { text: "หลังจากวันยาว ๆ อะไรช่วยให้คุณรู้สึกดีขึ้น?", options: ["เล่าเรื่องของวันนี้ให้ใครสักคนฟัง", "ใช้เวลาเงียบ ๆ อยู่กับตัวเอง"], values: ["E", "I"] },
  { text: "เวลาเล่าเรื่องที่ชอบ คุณมักเล่าถึง…", options: ["สิ่งที่เกิดขึ้นจริงอย่างชัดเจน", "ความหมายและสิ่งที่เรื่องนั้นทำให้นึกถึง"], values: ["S", "N"] },
  { text: "ถ้าเพื่อนมีความเห็นไม่ตรงกัน คุณมักจะ…", options: ["ช่วยเทียบเหตุผลของแต่ละทางเลือก", "ช่วยให้ทุกคนรู้สึกว่าได้รับการรับฟัง"], values: ["T", "F"] },
  { text: "วันหยุดที่กำลังจะมาถึง คุณชอบ…", options: ["เลือกสิ่งที่อยากทำไว้ล่วงหน้า", "เว้นที่ไว้ให้เปลี่ยนใจได้เสมอ"], values: ["J", "P"] },
] as const;

/**
 * answers[i] is 0 or 1 for question i (12 in all). A dimension's letter is the
 * second option's when at least two of its three answers pick the second option.
 */
export function calculateType(answers: number[]) {
  if (answers.length !== questions.length || answers.some((a) => a !== 0 && a !== 1))
    throw new Error("Please answer all questions.");
  return [0, 2, 4, 6]
    .map(
      (i, dimension) =>
        questions[i].values[answers[i] + answers[i + 1] + answers[8 + dimension] >= 2 ? 1 : 0],
    )
    .join("");
}
```

สร้าง `src/lib/details.ts`:

```ts
import raw from "./character-details.json";
import type { House } from "./data";

const houseKey = {
  lavender: "Lavenders",
  clover: "Clovers",
  "forget-me-not": "Forget-me-nots",
  dandelion: "Dandelions",
} as const;

/** Long-form copy of one character (English and Thai names, keywords, quote). */
export function getCharacterDetail(type: string) {
  return raw.characters[type.toUpperCase() as keyof typeof raw.characters];
}

/** Long-form copy of one house (subtitle, motto, keywords, description). */
export function getHouseDetail(id: House["id"]) {
  return raw.houses[houseKey[id]];
}
```

สร้าง `src/lib/quiz-steps.ts`:

```ts
export type SceneStep = {
  kind: "scene";
  id: string;
  badge: string;
  text: string;
  subtext: string;
  image: string;
  imageAlt: string;
  buttonText: string;
};
export type QuestionStep = { kind: "question"; questionIndex: number };
export type VibeStep = {
  kind: "special-vibe";
  id: string;
  text: string;
  subtext: string;
};
export type QuizStep = SceneStep | QuestionStep | VibeStep;

export const VIBES = [
  "สบาย",
  "ใส่ใจ",
  "สนุก",
  "อิสระ",
  "พอดี",
  "เข้าที่เข้าทาง",
  "ตื่นเต้น",
  "มั่นคง",
  "ไม่ยอมแพ้",
  "อบอุ่น",
] as const;

/** True only for the ten words the quiz offers; anything else in a URL is ignored. */
export function isVibe(value: string | undefined): value is (typeof VIBES)[number] {
  return VIBES.some((v) => v === value);
}

const q = (questionIndex: number): QuestionStep => ({ kind: "question", questionIndex });

export const QUIZ_STEPS: QuizStep[] = [
  {
    kind: "scene",
    id: "scene-intro",
    badge: "THE JOURNEY BEGINS",
    text: "ก้าวออกจากความเร่งรีบภายนอก...\nยินดีต้อนรับสู่เส้นทางอันเงียบสงบของ Pawsons",
    subtext: "สูดหายใจลึก ๆ ผ่อนคลาย แล้วมาเริ่มออกเดินทางด้วยกันนะ",
    image: "/characters/06_INFP.png",
    imageAlt: "Kumo เพื่อนก้อนเมฆใจดี",
    buttonText: "เริ่มออกเดินทาง",
  },
  q(0),
  q(1),
  q(2),
  q(3),
  {
    kind: "scene",
    id: "scene-stream",
    badge: "A GENTLE BREATHER",
    text: "หยุดพักสูดหายใจลึก ๆ ริมลำธารใบไม้\nเสียงสายน้ำใสและลมพัดเอื่อย ๆ ช่วยให้ใจค่อย ๆ เบาลง",
    subtext: "ไม่ต้องรีบนะ เดินไปด้วยจังหวะที่สบายที่สุดของคุณ",
    image: "/characters/14_ISFP.png",
    imageAlt: "Wendy ศิลปินใจเย็นริมลำธาร",
    buttonText: "เดินต่อ",
  },
  q(4),
  q(5),
  q(6),
  q(7),
  {
    kind: "scene",
    id: "scene-twilight",
    badge: "TWILIGHT TRAIL",
    text: "แสงแดดยามเย็นเริ่มทอแสงสีพาสเทลอบอุ่น\nรอยเท้าเล็ก ๆ บนผืนหญ้านำทางคุณไปข้างหน้า",
    subtext: "กลิ่นหอมของดอกไม้ลอยมาเบา ๆ ใกล้ถึงที่หมายแล้วล่ะ",
    image: "/characters/10_ISFJ.png",
    imageAlt: "Charlotte กับชาอุ่น ๆ และดอกไม้",
    buttonText: "ตามรอยเท้าไป",
  },
  q(8),
  q(9),
  q(10),
  q(11),
  {
    kind: "special-vibe",
    id: "special-vibe",
    text: "สิ่งที่ขาดไม่ได้ในที่พักใจของคุณคือ…",
    subtext: "เลือก 1 คำที่ตรงกับหัวใจของคุณที่สุดตอนนี้",
  },
  {
    kind: "scene",
    id: "scene-clearing",
    badge: "ALMOST HOME",
    text: "สุดทางเดินคือลานหญ้ากว้างที่แสงแดดอุ่นส่องถึง\nมีเพื่อนตัวน้อยกำลังรอทักทายคุณอยู่ตรงนั้น...",
    subtext: "พร้อมที่จะพบกับเพื่อนที่คล้ายคุณแล้วหรือยัง?",
    image: "/characters/02_INTP.png",
    imageAlt: "Mavis เพื่อนช่างสงสัย",
    buttonText: "พบเพื่อนของคุณ",
  },
];

/** Segments of the 12-part progress bar already filled on each story scene. */
export const SCENE_PROGRESS: Record<string, number> = {
  "scene-intro": 0,
  "scene-stream": 4,
  "scene-twilight": 8,
  "scene-clearing": 12,
};
```

- [x] **Step 5: รันเทสต์ให้ผ่าน**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/data.spec.ts`
Expected: ผ่านทั้งหมด (6 เทสต์ ไม่มี failure) ถ้า `typecheck` ฟ้อง JSON ให้ตรวจ `resolveJsonModule` (เปิดอยู่แล้วใน `tsconfig.json`)

- [x] **Step 6: Commit**

```bash
git add -A
git commit -m "Add characters, quiz data and scoring with tests

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 2: ชิ้นส่วนตัวละคร + `/characters` + `/characters/[type]`

**Files:**
- Create: `src/components/character-ui.tsx`, `src/app/characters/page.tsx`, `src/app/characters/[type]/page.tsx`, `tests/characters.spec.ts`
- Modify: `tests/foundation.spec.ts` (เทสต์ not-found เปลี่ยนไปใช้ `/contents` เพราะ `/characters` มีจริงแล้ว)

**Interfaces:**
- Consumes: `characters`, `houses`, `getCharacter`, `Character` (Task 1); `getCharacterDetail`, `getHouseDetail`; `HouseTile`, `PatternTile`, `TextTile`, `houseVars`, `BackButton`, `ChipLink`, `pillButton`, `cn`
- Produces: `characterHref(c: { type: string }): string`, `CharacterTile({ character })`, `FriendFace({ type, className })`, `Keywords({ words, label, className })`

- [x] **Step 1: แก้เทสต์เฟส 1 ที่ใช้ `/characters` เป็นหน้าที่ยังไม่มี**

ใน `tests/foundation.spec.ts` เทสต์ `links to pages that do not exist yet land on a working not-found page` เปลี่ยน `page.goto("/characters")` เป็น `page.goto("/contents")` (หน้า `/contents` มาเฟส 3)

- [x] **Step 2: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/characters.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("/characters: one region per house, four friends each", async ({ page }) => {
  await page.goto("/characters");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const names = ["Lavender", "Clover", "Forget-me-not", "Dandelion"];
  for (const name of names) {
    const region = page.getByRole("region", { name: new RegExp(name) });
    await expect(region.locator('a[href^="/characters/"]')).toHaveCount(4);
  }
  await expect(page.locator('main a[href^="/characters/"]')).toHaveCount(16);
});

test("character tiles go to the profile and the profile shows its sections", async ({ page }) => {
  await page.goto("/characters");
  await page.getByRole("region", { name: /Clover/ }).getByRole("link", { name: /Kumo/ }).click();
  await expect(page).toHaveURL(/\/characters\/infp$/);
  await expect(page.getByRole("heading", { level: 1, name: /Kumo/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "รู้จัก Kumo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute("href", "/quiz");
  // Four house mates, the current one marked.
  const mates = page.getByRole("region", { name: /Clover House/ }).locator('a[href^="/characters/"]');
  await expect(mates).toHaveCount(4);
  await expect(page.locator('a[aria-current="page"][href="/characters/infp"]')).toHaveCount(1);
});

test("previous and next wrap around the 16 friends", async ({ page }) => {
  await page.goto("/characters/intj");
  const pager = page.getByRole("navigation", { name: "ตัวละครก่อนหน้าและถัดไป" });
  await expect(pager.getByRole("link").first()).toHaveAttribute("href", "/characters/esfp");
  await expect(pager.getByRole("link").last()).toHaveAttribute("href", "/characters/intp");
  await page.goto("/characters/esfp");
  await expect(
    page.getByRole("navigation", { name: "ตัวละครก่อนหน้าและถัดไป" }).getByRole("link").last(),
  ).toHaveAttribute("href", "/characters/intj");
});

test("an unknown character lands on the not-found page", async ({ page }) => {
  const response = await page.goto("/characters/zzz");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
});

test("all 16 profiles render with their own name", async ({ page }) => {
  const types = ["intj","intp","entj","entp","infj","infp","enfj","enfp","istj","isfj","estj","esfj","istp","isfp","estp","esfp"];
  for (const type of types) {
    const response = await page.goto(`/characters/${type}`);
    expect(response?.status(), type).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), type).toContainText(type.toUpperCase());
  }
});

test("each profile and list has at most one pattern tile", async ({ page }) => {
  await page.goto("/characters");
  await expect(page.locator(".pattern-tile")).toHaveCount(0);
  await page.goto("/characters/infp");
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
});
```

- [x] **Step 3: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test tests/characters.spec.ts`
Expected: FAIL (หน้ายังไม่มี จึงได้ 404 ทุกข้อ ยกเว้นข้อ unknown character ที่ผ่านแล้ว)

- [x] **Step 4: เขียนชิ้นส่วน**

สร้าง `src/components/character-ui.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { houseVars } from "@/components/tiles";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

export const characterHref = (c: { type: string }) =>
  `/characters/${c.type.toLowerCase()}`;

/** Character card: the friend on a flat house tint, name, type and a one-line tagline. */
export function CharacterTile({ character: c }: { character: Character }) {
  return (
    <Link
      href={characterHref(c)}
      style={houseVars(c.house)}
      className="group flex min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-ink press-card [--depth:3px] md:p-2.5"
    >
      <span className="relative block aspect-square overflow-hidden rounded-tile bg-(--band)">
        <Image
          src={c.image}
          alt=""
          fill
          sizes="(max-width: 767px) 45vw, 240px"
          className="object-contain p-[10%] group-hover:-translate-y-1"
        />
      </span>
      <span className="grid gap-1 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-body font-bold md:text-lead">
          <span lang="en">{c.name}</span>
          <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 text-caption font-bold text-(--house-ink)">
            {c.type}
          </span>
        </span>
        <span className="line-clamp-2 text-body-sm text-ink-muted">
          {c.tagline}
        </span>
      </span>
    </Link>
  );
}

/** Small square portrait of a friend (the cropped face). */
export function FriendFace({
  type,
  className,
}: {
  type: string;
  className?: string;
}) {
  return (
    <Image
      src={`/characters/faces/${type}.png`}
      alt=""
      width={162}
      height={124}
      sizes="76px"
      className={cn("h-auto w-full rounded-tile", className)}
    />
  );
}

/** Row of keyword pills; the words are English. */
export function Keywords({
  words,
  label,
  className,
}: {
  words: readonly string[];
  label: string;
  className?: string;
}) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {words.map((word) => (
        <li
          key={word}
          lang="en"
          className="rounded-full bg-cream px-3.5 py-1 text-body-sm font-medium text-(--house-ink)"
        >
          {word}
        </li>
      ))}
    </ul>
  );
}
```

สร้าง `src/app/characters/page.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { CharacterTile } from "@/components/character-ui";
import { ChipLink } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { HouseTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc } from "@/lib/data";

export const metadata = { title: "Characters" };

export default function Page() {
  return (
    <div className="grid gap-3 pt-6 pb-16 md:gap-4 md:pt-10">
      <h1 className="sr-only">
        เพื่อนทั้ง {characters.length} ตัวในโลกของ Pawsons
      </h1>
      {houses.map((house) => (
        <HouseTile
          key={house.id}
          style={houseVars(house)}
          aria-labelledby={`house-${house.id}`}
          className="focus-ink [--focus-ring:var(--house-ink)]"
        >
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3 md:mb-6">
            <h2
              id={`house-${house.id}`}
              className="flex items-center gap-3 text-title text-(--house-ink)"
            >
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={48}
                height={48}
                className="size-10 shrink-0 object-contain"
              />
              <span lang="en">{house.name}</span>
            </h2>
            <ChipLink href={`/houses/${house.id}`}>
              รู้จักบ้านนี้
              <ArrowUpRightIcon size={14} aria-hidden="true" />
            </ChipLink>
          </header>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {characters
              .filter((c) => c.house.id === house.id)
              .map((c) => (
                <CharacterTile key={c.type} character={c} />
              ))}
          </div>
        </HouseTile>
      ))}
      <div className="wrap">
        <TextTile aria-labelledby="invite-title" className="justify-items-center text-center">
          <h2 id="invite-title" className="text-heading">
            ทุกตัวตนมีเรื่องราวของตัวเอง
          </h2>
          <p className="max-w-[36ch] text-body">
            {characters.length} บุคลิก {houses.length} บ้าน
            และอีกหลายมุมเล็ก ๆ ที่อยากให้คุณรู้จัก
          </p>
          <Link href="/quiz" className={pillButton()}>
            ค้นหาเพื่อนของคุณ
          </Link>
        </TextTile>
      </div>
    </div>
  );
}
```

สร้าง `src/app/characters/[type]/page.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "@phosphor-icons/react/dist/ssr";
import { characterHref, FriendFace, Keywords } from "@/components/character-ui";
import { BackButton, ChipLink } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { HouseTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, getCharacter, houseSigilSrc } from "@/lib/data";
import { getCharacterDetail, getHouseDetail } from "@/lib/details";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const c = getCharacter((await params).type);
  return { title: c ? `${c.name} · ${c.type}` : "Characters" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const c = getCharacter((await params).type);
  if (!c) notFound();
  const detail = getCharacterDetail(c.type);
  const house = getHouseDetail(c.house.id);
  const mates = characters.filter((x) => x.house.id === c.house.id);
  const index = characters.findIndex((x) => x.type === c.type);
  const previous = characters[(index + characters.length - 1) % characters.length];
  const next = characters[(index + 1) % characters.length];

  return (
    <article style={houseVars(c.house)} className="focus-ink [--focus-ring:var(--house-ink)]">
      <div className="wrap page-top">
        <BackButton href="/characters" label="กลับไปหน้าเพื่อนทั้งหมด" />
        <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
          <PatternTile className="grid min-h-[280px] place-items-center p-6 md:min-h-[420px]">
            <Image
              src={`/characters/reference/chibis/${c.type}.webp`}
              alt={`${c.name} · ${c.type}`}
              width={480}
              height={480}
              unoptimized
              preload
              className="h-auto w-[80%] max-w-[360px] object-contain"
            />
          </PatternTile>
          <TextTile className="content-center">
            <h1
              lang="en"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[clamp(48px,6vw,72px)] leading-[1.06] text-(--house-ink)"
            >
              {c.name}
              <span className="rounded-tile border border-line-strong px-3 py-2 text-body font-medium leading-none">
                {c.type}
              </span>
            </h1>
            <p lang="en" className="text-title text-ink">
              {detail.name_en}
            </p>
            <Keywords words={detail.keywords} label="ลักษณะบุคลิก" />
            <div className="grid gap-1">
              <p lang="en" className="text-lead text-ink-soft">
                “{detail.tagline_en}”
              </p>
              <p className="text-body">{detail.tagline_th}</p>
            </div>
            <Link href="/quiz" className={pillButton()}>
              ค้นหาเพื่อนของคุณ
            </Link>
            <div className="flex flex-wrap gap-3">
              <ChipLink href={`/contents?character=${c.type}`}>
                เรื่องเล่าของ {c.name}
                <ArrowRightIcon size={16} aria-hidden="true" />
              </ChipLink>
              <ChipLink href={`/shop?character=${c.type}`}>
                พา {c.name} กลับบ้าน
                <ArrowUpRightIcon size={16} aria-hidden="true" />
              </ChipLink>
            </div>
          </TextTile>
        </div>

        <section
          aria-labelledby="about-title"
          className="grid gap-4 py-12 md:grid-cols-[0.65fr_1.35fr] md:gap-12 md:py-16"
        >
          <h2 id="about-title" className="text-title md:text-heading">
            รู้จัก {c.name}
          </h2>
          <p className="max-w-[70ch] text-lead text-ink-soft">{detail.desc}</p>
        </section>

        <figure className="mx-auto mb-12 max-w-[800px] text-center md:mb-16">
          <blockquote className="grid gap-3">
            <p lang="en" className="text-[clamp(22px,2.5vw,32px)] leading-[1.5] text-balance text-(--house-ink)">
              “{detail.quote_en}”
            </p>
            <p className="text-body text-ink-soft">{detail.quote_th}</p>
          </blockquote>
          <figcaption className="mt-4 flex flex-wrap justify-center gap-x-3 text-body-sm text-(--house-ink)">
            <span lang="en">{detail.author_en}</span>
            <span>{detail.author_th}</span>
          </figcaption>
        </figure>
      </div>

      <HouseTile aria-labelledby="house-title">
        <div className="grid items-center gap-6 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
          <Image
            src={houseSigilSrc(c.house)}
            alt={`ตราประจำบ้าน ${c.house.name}`}
            width={300}
            height={300}
            className="mx-auto h-auto w-[180px] md:w-[min(100%,260px)]"
          />
          <div className="grid gap-3 justify-items-start">
            <h2 id="house-title" lang="en" className="text-[clamp(28px,3.2vw,44px)] text-(--house-ink)">
              {c.house.name} House
            </h2>
            <p lang="en" className="text-lead text-(--house-ink)">
              {house.sub}
            </p>
            <p className="text-lead text-(--house-ink)">“{house.motto_th}”</p>
            <Keywords words={house.keywords} label="บุคลิกของบ้าน" />
            <ChipLink href={`/houses/${c.house.id}`}>
              รู้จักบ้าน {c.house.name}
              <ArrowUpRightIcon size={16} aria-hidden="true" />
            </ChipLink>
          </div>
        </div>
        <h3 className="mt-8 mb-4 border-t border-line-strong pt-6 text-title">
          สมาชิกในบ้าน
        </h3>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {mates.map((m) => (
            <li key={m.type}>
              <Link
                href={characterHref(m)}
                aria-current={m.type === c.type ? "page" : undefined}
                className="flex min-h-11 flex-col gap-2 rounded-tile bg-cream p-3 text-(--house-ink) hover:-translate-y-0.5 aria-[current=page]:outline-2 aria-[current=page]:outline-(--house-ink)"
              >
                <span className="relative block aspect-square">
                  <Image
                    src={m.image}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 40vw, 200px"
                    className="object-contain"
                  />
                </span>
                <span className="flex items-baseline justify-between gap-2">
                  <strong lang="en" className="text-lead">
                    {m.name}
                  </strong>
                  <span className="text-caption">{m.type}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </HouseTile>

      <nav
        aria-label="ตัวละครก่อนหน้าและถัดไป"
        className="wrap grid grid-cols-2 gap-4 pt-8 pb-16"
      >
        <Link href={characterHref(previous)} className="flex min-h-11 items-center gap-3 py-3">
          <ArrowLeftIcon size={20} aria-hidden="true" className="max-md:hidden" />
          <FriendFace type={previous.type} className="w-11 shrink-0 md:w-[60px]" />
          <span className="grid min-w-0">
            <small className="text-caption text-ink-muted">เพื่อนก่อนหน้า</small>
            <strong lang="en" className="text-lead">{previous.name}</strong>
          </span>
        </Link>
        <Link href={characterHref(next)} className="flex min-h-11 items-center justify-end gap-3 py-3 text-right">
          <span className="grid min-w-0">
            <small className="text-caption text-ink-muted">เพื่อนถัดไป</small>
            <strong lang="en" className="text-lead">{next.name}</strong>
          </span>
          <FriendFace type={next.type} className="w-11 shrink-0 md:w-[60px]" />
          <ArrowRightIcon size={20} aria-hidden="true" className="max-md:hidden" />
        </Link>
      </nav>
    </article>
  );
}
```

หมายเหตุ: `HouseTile` ในหน้านี้ไม่ต้องห่อ `wrap` เพราะมี `wrap` ในตัว

- [x] **Step 5: ตรวจ**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/characters.spec.ts tests/foundation.spec.ts`
Expected: ผ่านทั้งหมด ถ้าเทสต์ "previous and next" ล้ม ให้ตรวจลำดับใน `characters` (INTJ เป็นตัวแรก ESFP เป็นตัวสุดท้าย)

- [x] **Step 6: Commit**

```bash
git add -A
git commit -m "Add characters list and character profile pages

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 3: `/houses` + `/houses/[house]`

**Files:**
- Create: `src/app/houses/page.tsx`, `src/app/houses/[house]/page.tsx`, `tests/houses.spec.ts`

**Interfaces:**
- Consumes: `houses`, `characters`, `houseSigilSrc`, `getHouseDetail`, `CharacterTile`, `FriendFace`, `Keywords`, `HouseTile`, `LinkTile`, `PatternTile`, `TextTile`, `houseVars`, `BackButton`, `ChipLink`, `pillButton`

- [x] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/houses.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("/houses shows four houses with their four members", async ({ page }) => {
  await page.goto("/houses");
  await expect(page.getByRole("heading", { level: 1, name: "บ้านไหนที่เป็นคุณ" })).toBeVisible();
  const sections = page.locator("main section[id]");
  await expect(sections).toHaveCount(4);
  for (const section of await sections.all()) {
    await expect(section.locator('a[href^="/characters/"]')).toHaveCount(4);
  }
  await expect(page.locator(".pattern-tile")).toHaveCount(0);
});

test("the house picker jumps to its section", async ({ page }) => {
  await page.goto("/houses");
  await page.getByRole("navigation", { name: "เลือกบ้าน" }).getByRole("link", { name: /Dandelion/ }).click();
  await expect(page).toHaveURL(/#dandelion$/);
});

test("house profile: name, members, one pattern tile, link to the quiz", async ({ page }) => {
  await page.goto("/houses/clover");
  await expect(page.getByRole("heading", { level: 1, name: "Clover House" })).toBeVisible();
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
  await expect(page.getByRole("region", { name: /สมาชิกบ้าน Clover/ }).locator('a[href^="/characters/"]')).toHaveCount(4);
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute("href", "/quiz");
});

test("every house profile renders", async ({ page }) => {
  for (const id of ["lavender", "clover", "forget-me-not", "dandelion"]) {
    const response = await page.goto(`/houses/${id}`);
    expect(response?.status(), id).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), id).toContainText("House");
  }
});

test("an unknown house lands on the not-found page", async ({ page }) => {
  const response = await page.goto("/houses/zzz");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
});
```

- [x] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test tests/houses.spec.ts`
Expected: FAIL ยกเว้นข้อ unknown house

- [x] **Step 3: เขียนหน้า**

สร้าง `src/app/houses/page.tsx`:

```tsx
import Image from "next/image";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { FriendFace } from "@/components/character-ui";
import { ChipLink } from "@/components/paper-ui";
import { HouseTile, LinkTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc } from "@/lib/data";
import Link from "next/link";
import { characterHref } from "@/components/character-ui";

export const metadata = { title: "Four houses" };

const tints = ["bg-lavender", "bg-clover", "bg-forget", "bg-dandelion"];

export default function Page() {
  return (
    <div className="grid gap-3 pt-6 pb-16 md:gap-4 md:pt-10">
      <section className="wrap grid gap-5 py-4 text-center md:py-8" aria-labelledby="houses-title">
        <h1 id="houses-title" className="text-heading md:text-[clamp(40px,4vw,56px)]">
          บ้านไหนที่เป็นคุณ
        </h1>
        <nav aria-label="เลือกบ้าน" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {houses.map((house, i) => (
            <LinkTile key={house.id} href={`#${house.id}`} className={tints[i]}>
              <Image src={houseSigilSrc(house)} alt="" width={64} height={64} className="h-auto w-14" />
              <span lang="en" className="text-body font-bold">
                {house.name}
              </span>
            </LinkTile>
          ))}
        </nav>
      </section>

      {houses.map((house) => {
        const members = characters.filter((c) => c.house.id === house.id);
        return (
          <HouseTile
            key={house.id}
            id={house.id}
            style={houseVars(house)}
            aria-labelledby={`house-${house.id}`}
            className="focus-ink scroll-mt-24 [--focus-ring:var(--house-ink)]"
          >
            <div className="grid items-center gap-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={300}
                height={300}
                className="mx-auto h-auto w-[160px] md:w-[min(100%,240px)]"
              />
              <div className="grid justify-items-start gap-3 text-(--house-ink)">
                <h2 id={`house-${house.id}`} lang="en" className="text-[clamp(30px,4vw,44px)] text-(--house-ink)">
                  {house.name}
                </h2>
                <p className="text-lead">{house.thai}</p>
                <p lang="en" className="text-caption">{house.groupTitle}</p>
                <p lang="en" className="text-lead">“{house.motto}”</p>
                <p className="max-w-[42ch] text-body">{house.description}</p>
                <ChipLink href={`/houses/${house.id}`}>
                  รู้จักบ้าน {house.name}
                  <ArrowUpRightIcon size={16} aria-hidden="true" />
                </ChipLink>
                <ul aria-label={`สมาชิกบ้าน ${house.name}`} className="mt-2 grid w-full max-w-[360px] grid-cols-4 gap-2">
                  {members.map((c) => (
                    <li key={c.type}>
                      <Link href={characterHref(c)} className="flex min-h-11 flex-col items-center gap-1 rounded-tile p-1 text-body-sm">
                        <FriendFace type={c.type} className="max-w-[76px]" />
                        <span lang="en">{c.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </HouseTile>
        );
      })}
    </div>
  );
}
```

สร้าง `src/app/houses/[house]/page.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterTile, Keywords } from "@/components/character-ui";
import { BackButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { HouseTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc } from "@/lib/data";
import { getHouseDetail } from "@/lib/details";

export function generateStaticParams() {
  return houses.map((h) => ({ house: h.id }));
}

const find = (id: string) => houses.find((h) => h.id === id);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ house: string }>;
}) {
  const h = find((await params).house);
  return { title: h ? `${h.name} House` : "Four houses" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ house: string }>;
}) {
  const house = find((await params).house);
  if (!house) notFound();
  const detail = getHouseDetail(house.id);
  const members = characters.filter((c) => c.house.id === house.id);

  return (
    <article style={houseVars(house)} className="focus-ink [--focus-ring:var(--house-ink)]">
      <div className="wrap page-top">
        <BackButton href="/houses" label="กลับไปบ้านทั้งสี่" />
        <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
          <PatternTile className="grid min-h-[260px] place-items-center p-6 md:min-h-[400px]">
            <Image
              src={houseSigilSrc(house)}
              alt={`ตราบ้าน ${house.name}`}
              width={380}
              height={380}
              preload
              className="h-auto w-[60%] max-w-[300px]"
            />
          </PatternTile>
          <TextTile className="content-center">
            <h1 lang="en" className="text-[clamp(44px,5vw,64px)] leading-[1.06] text-(--house-ink)">
              {house.name} House
            </h1>
            <p className="text-title">{house.thai}</p>
            <p lang="en" className="text-caption text-ink-muted">{house.groupTitle}</p>
            <Keywords words={detail.keywords} label="บรรยากาศของบ้าน" />
            <div className="grid gap-1">
              <p lang="en" className="text-lead text-ink-soft">“{house.motto}”</p>
              <p className="text-body">{house.description}</p>
            </div>
          </TextTile>
        </div>

        <section aria-labelledby="story-title" className="grid gap-4 py-12 md:grid-cols-[0.65fr_1.35fr] md:gap-12 md:py-16">
          <h2 id="story-title" className="text-title md:text-heading">
            ทำความรู้จักบ้าน
          </h2>
          <div className="grid max-w-[70ch] gap-3 text-lead text-ink-soft">
            {detail.desc.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      </div>

      <HouseTile aria-label={`สมาชิกบ้าน ${house.name}`}>
        <h2 className="mb-5 text-title text-(--house-ink)">สมาชิกบ้าน {house.name}</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {members.map((c) => (
            <li key={c.type}>
              <CharacterTile character={c} />
            </li>
          ))}
        </ul>
      </HouseTile>

      <div className="wrap pt-3 pb-16 md:pt-4">
        <TextTile className="justify-items-center text-center">
          <h2 className="text-heading">เพื่อนตัวไหนคล้ายคุณ?</h2>
          <p className="max-w-[36ch] text-body">12 คำถามสบาย ๆ ใช้เวลาประมาณ 3 นาที</p>
          <Link href="/quiz" className={pillButton()}>
            ค้นหาเพื่อนของคุณ
          </Link>
        </TextTile>
      </div>
    </article>
  );
}
```

หมายเหตุ: ใน `src/app/houses/page.tsx` รวม `import Link` และ `characterHref` ให้อยู่ตอนต้นไฟล์อย่างเป็นระเบียบ (ใน plan แยกบรรทัดเพื่ออ่านง่าย) และ `HouseTile` ต้องแทนที่ `<section aria-label>` ใน `[house]/page.tsx` ได้ เพราะรับ props ของ `section`

- [x] **Step 4: ตรวจ**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/houses.spec.ts`
Expected: ผ่านทั้งหมด

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "Add houses list and house profile pages

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 4: หน้าแรก + `HeroChibis`

**Files:**
- Create: `src/components/hero-chibis.tsx`, `tests/home.spec.ts`
- Modify: `src/app/page.tsx` (เขียนใหม่), `tests/foundation.spec.ts` (regex ปุ่มของเทสต์ 360px)

**Interfaces:**
- Consumes: `characters`, `Character`, `houses`, `houseSigilSrc`, `TextTile`, `PatternTile`, `LinkTile`, `houseVars`, `pillButton`, `FriendFace`
- Produces: `HeroChibis({ characters, className })` (Client) ที่มี `role="img"` และ `aria-label` ขึ้นต้นด้วย `Pawsons:` ตามด้วยชื่อ 4 ตัวที่แสดงอยู่

- [x] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/home.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("home: headline, one primary button to the quiz, four destinations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "A little place to be you." })).toBeVisible();
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute("href", "/quiz");
  const dest = page.getByRole("navigation", { name: "สำรวจหน้าอื่นใน Pawsons" }).getByRole("link");
  await expect(dest).toHaveCount(4);
  await expect(dest.nth(0)).toHaveAttribute("href", "/characters");
  await expect(dest.nth(1)).toHaveAttribute("href", "/houses");
  await expect(dest.nth(2)).toHaveAttribute("href", "/contents");
  await expect(dest.nth(3)).toHaveAttribute("href", "/shop");
});

test("home: the text tile is a flat pastel tile, not a cream card on a ledge", async ({ page }) => {
  await page.goto("/");
  const tile = page.locator("section[aria-labelledby=home-title]");
  await expect(tile).toHaveCSS("background-color", "rgb(255, 247, 215)");
  await expect(tile).toHaveCSS("box-shadow", "none");
});

test("home: exactly one pattern tile and four chibis in a row", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
  await expect(page.locator("[data-chibi]")).toHaveCount(4);
  for (const chibi of await page.locator("[data-chibi]").all()) {
    await expect(chibi).toBeVisible();
    expect(await chibi.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});

test("the chibis really swap to other friends, with no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  const group = page.getByRole("img", { name: /^Pawsons:/ });
  const first = await group.getAttribute("aria-label");
  await expect.poll(() => group.getAttribute("aria-label"), { timeout: 12000 }).not.toBe(first);
  // Never an empty slot after a swap.
  await expect(page.locator("[data-chibi]")).toHaveCount(4);
  // Leave and come back: cleanup must not throw.
  await page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" }).click();
  await expect(page).toHaveURL(/\/quiz$/);
  await page.goBack();
  await expect(page.locator("[data-chibi]")).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("reduced motion: the swap still happens and every chibi is fully visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const group = page.getByRole("img", { name: /^Pawsons:/ });
  const first = await group.getAttribute("aria-label");
  await expect.poll(() => group.getAttribute("aria-label"), { timeout: 12000 }).not.toBe(first);
  await expect(page.locator("[data-chibi]").first()).toHaveCSS("opacity", "1");
});

test("home fits a phone: tiles in two columns, no sideways scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const nav = page.getByRole("navigation", { name: "สำรวจหน้าอื่นใน Pawsons" });
  const boxes = await nav.getByRole("link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(boxes.map((x) => Math.round(x))).size).toBe(2);
});
```

- [x] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test tests/home.spec.ts`
Expected: FAIL (หน้าแรกยังเป็นหน้าชั่วคราว)

- [x] **Step 3: `HeroChibis`**

สร้าง `src/components/hero-chibis.tsx`:

```tsx
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

const SLOTS = 4;
const HOLD = 2.8;

const chibiSrc = (c: Character) => `/characters/reference/chibis/${c.type}.webp`;

/**
 * Four chibis in a row, one per house. Each round every slot swaps to the next
 * member of its house, so four rounds cycle through all 16 characters. This is
 * the one place that uses GSAP; under reduced motion the swap is a plain fade.
 */
export function HeroChibis({
  characters,
  className,
}: {
  characters: readonly Character[];
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  const rounds = Math.ceil(characters.length / SLOTS);
  const pick = (r: number, slot: number) =>
    characters[(slot * rounds + (r % rounds)) % characters.length];

  // Decoded images are kept so the browser cannot drop them before the swap.
  const cache = useRef(new Map<string, HTMLImageElement>());
  const load = (r: number) =>
    Promise.all(
      Array.from({ length: SLOTS }, (_, s) => {
        const src = chibiSrc(pick(r, s));
        let img = cache.current.get(src);
        if (!img) {
          img = new window.Image();
          img.src = src;
          cache.current.set(src, img);
        }
        return img.decode().catch(() => undefined);
      }),
    );
  const loadRef = useRef(load);
  loadRef.current = load;

  // Warm the next round while the current one is on screen.
  useEffect(() => {
    void loadRef.current(round + 1);
  }, [round]);

  // Layout effect: the new images get their hidden start state before paint.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const chars = root.querySelectorAll<HTMLElement>("[data-chibi]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (vars: gsap.TweenVars) => (still ? {} : vars);
    let alive = true;

    const ctx = gsap.context(() => {
      // Swap only once the next four are decoded, so no slot comes up empty.
      const next = () => {
        void loadRef.current(round + 1).then(() => {
          if (alive) setRound(round + 1);
        });
      };
      const tl = gsap.timeline({ delay: HOLD, onComplete: next });
      gsap.fromTo(
        chars,
        { opacity: 0, ...move({ yPercent: 40, scaleX: 1.15, scaleY: 0.6 }) },
        {
          opacity: 1,
          ...move({ yPercent: 0, scaleX: 1, scaleY: 1 }),
          duration: 0.7,
          ease: still ? "power1.out" : "back.out(2.2)",
          stagger: 0.09,
        },
      );
      tl.to(chars, {
        keyframes: [
          { ...move({ yPercent: -10, scaleY: 1.08, scaleX: 0.94 }), duration: 0.18, ease: "power2.out" },
          { opacity: 0, ...move({ yPercent: 6, scaleY: 0.6, scaleX: 1.1 }), duration: 0.3, ease: "power2.in" },
        ],
        stagger: 0.08,
      });
      const pause = () => tl.pause();
      const resume = () => tl.resume();
      root.addEventListener("mouseenter", pause);
      root.addEventListener("mouseleave", resume);
      return () => {
        root.removeEventListener("mouseenter", pause);
        root.removeEventListener("mouseleave", resume);
      };
    }, root);

    return () => {
      alive = false;
      ctx.revert();
    };
  }, [round]);

  const shown = Array.from({ length: SLOTS }, (_, s) => pick(round, s));

  return (
    <div
      ref={rootRef}
      className={cn("relative flex w-full items-end justify-center", className)}
      role="img"
      aria-label={`Pawsons: ${shown.map((c) => c.name).join(", ")}`}
    >
      {shown.map((c, s) => (
        // The middle two stand in front and a little larger.
        <div
          key={s}
          className={cn(
            "relative -mx-[8%] flex-none",
            s === 1 ? "z-3 w-[41%]" : s === 2 ? "z-2 w-[41%]" : "z-1 w-[33%]",
          )}
        >
          {/* A plain img on purpose: the swap needs the decoded image in hand. */}
          <img
            data-chibi
            src={chibiSrc(c)}
            alt=""
            width={500}
            height={500}
            decoding="async"
            fetchPriority={round === 0 ? "high" : "auto"}
            className="block h-auto w-full origin-bottom will-change-[transform,opacity]"
          />
        </div>
      ))}
    </div>
  );
}
```

หมายเหตุ: `z-1/z-2/z-3` ภายในกลุ่มตัวละครเป็นลำดับซ้อนในท้องถิ่น (ไม่ใช่ชั้นระบบ) ถ้า `check:design` หรือกฎ z-index ของเฟส 1 คัดค้าน ให้บันทึกเป็น ruling ในเลดเจอร์ แล้วใส่ใน allow list พร้อมเหตุผล (ตัวตรวจปัจจุบันไม่มีกฎ z-index)

- [x] **Step 4: หน้าแรก**

เขียน `src/app/page.tsx` ใหม่ทั้งไฟล์:

```tsx
import Image from "next/image";
import Link from "next/link";
import { FriendFace } from "@/components/character-ui";
import { HeroChibis } from "@/components/hero-chibis";
import { pillButton } from "@/components/pill-button";
import { LinkTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc } from "@/lib/data";

const destinations = [
  {
    href: "/characters",
    title: "Characters",
    desc: `ทำความรู้จักเพื่อนทั้ง ${characters.length} ตัว`,
    tone: "bg-lavender",
    art: (
      <span className="grid grid-cols-[repeat(2,44px)] gap-1.5">
        {["INTJ", "ENFP", "ISFJ", "ESTP"].map((type) => (
          <FriendFace key={type} type={type} className="w-11" />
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
      <span className="flex">
        {houses.map((house) => (
          <Image key={house.id} src={houseSigilSrc(house)} alt="" width={80} height={80} className="-mx-1 size-11" />
        ))}
      </span>
    ),
  },
  {
    href: "/contents",
    title: "Little Stories",
    desc: "เรื่องเล็ก ๆ จากบ้านของเพื่อน ๆ",
    tone: "bg-forget",
    art: <FriendFace type="INFP" className="w-16" />,
  },
  {
    href: "/shop",
    title: "Bring a friend home",
    desc: "ตุ๊กตาและของน่ารักจากเพื่อน ๆ",
    tone: "bg-dandelion",
    art: <FriendFace type="ESFP" className="w-16" />,
  },
];

export default function Home() {
  return (
    <div className="wrap grid grid-cols-2 gap-3 pt-6 pb-16 md:grid-cols-4 md:gap-4 md:pt-10">
      <TextTile
        aria-labelledby="home-title"
        className="col-span-2 bg-dandelion shadow-none md:row-span-2"
      >
        <h1
          id="home-title"
          className="text-[clamp(30px,8vw,38px)] leading-[1.1] tracking-[-0.025em] text-balance md:text-[clamp(44px,5vw,64px)]"
        >
          A little place
          <br />
          to be you.
        </h1>
        <p className="max-w-[34ch] text-body text-ink-soft text-pretty">
          พักเรื่องวุ่นวายไว้สักครู่ แล้วค่อย ๆ รู้จักตัวเอง
          ผ่านเพื่อนตัวน้อยในโลกของ Pawsons
        </p>
        <Link href="/quiz" className={pillButton()}>
          ค้นหาเพื่อนของคุณ
        </Link>
      </TextTile>

      <PatternTile
        style={houseVars(houses[1])}
        className="col-span-2 grid min-h-[260px] items-end justify-items-center px-4 pt-6 md:row-span-2"
      >
        <HeroChibis characters={characters} className="max-w-[420px]" />
      </PatternTile>

      <nav
        aria-label="สำรวจหน้าอื่นใน Pawsons"
        className="col-span-2 grid grid-cols-subgrid gap-3 md:col-span-4 md:gap-4"
      >
        {destinations.map((item) => (
          <LinkTile key={item.href} href={item.href} className={item.tone}>
            <span aria-hidden="true" className="grid min-h-16 place-items-center">
              {item.art}
            </span>
            <span className="grid gap-1">
              <span className="text-body font-bold">{item.title}</span>
              <span className="text-body-sm text-ink-muted">{item.desc}</span>
            </span>
          </LinkTile>
        ))}
      </nav>
    </div>
  );
}
```

แก้ `tests/foundation.spec.ts` ในเทสต์ `button labels stay on one line at 360px` เปลี่ยนส่วน `ดูหน้าตัวอย่าง` ใน regex เป็น `ค้นหาเพื่อนของคุณ`

- [x] **Step 5: ตรวจ**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/home.spec.ts tests/foundation.spec.ts`
Expected: ผ่านทั้งหมด ถ้าชั้น `grid-cols-subgrid` ทำให้ช่องล่างไม่เป็น 2 คอลัมน์ที่ 360px ให้ใช้ `grid-cols-2 md:grid-cols-4` ตรงๆ บน `nav` แล้วบันทึกเป็น ruling

- [x] **Step 6: ตรวจภาพ**

Run: เปิด dev server พอร์ต 3100 แล้ว `npm run shoot -- phase2-home` (เพิ่ม `"/characters"`, `"/characters/infp"`, `"/houses"`, `"/houses/clover"`, `"/quiz"`, `"/results/infp"`, `"/share/infp"` ใน `routes` ของ `scripts/shoot.mjs` ก่อน) เปิดภาพ `home-m375.png`, `home-d1280.png` ตรวจ: (1) หัวข้อไม่ล้นกระเบื้อง (2) ตัวละคร 4 ตัวอยู่ในกระเบื้องลายและไม่ถูกตัด (3) ช่องล่าง 2x2 บนมือถือ แถวเดียวบนเดสก์ท็อป (4) มีลายบ้านจุดเดียว

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "Add home page with GSAP chibis

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 5: `/quiz`

**Files:**
- Create: `src/components/quiz.tsx`, `src/app/quiz/page.tsx`, `tests/quiz.spec.ts`

**Interfaces:**
- Consumes: `QUIZ_STEPS`, `SCENE_PROGRESS`, `VIBES`, `questions`, `calculateType`, `characters`, `pillButton`, `IconDisc`, `cn`
- Produces: `Quiz()` (Client) เมื่อจบ `router.push("/results/{type ตัวพิมพ์เล็ก}?vibe={คำที่เลือก}")`

- [x] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/quiz.spec.ts`:

```ts
import { test, expect, type Page } from "@playwright/test";

async function startQuiz(page: Page) {
  await page.goto("/quiz");
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();
  await page.getByRole("button", { name: "เริ่มออกเดินทาง" }).click();
}

/** Answer question `i` with option `choice` and move on, passing story scenes. */
async function answer(page: Page, i: number, choice: number) {
  await page.getByRole("radio").nth(choice).check();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  if (i === 3) await page.getByRole("button", { name: "เดินต่อ" }).click();
  if (i === 7) await page.getByRole("button", { name: "ตามรอยเท้าไป" }).click();
}

test("start screen, then scene, then the first question blocks until answered", async ({ page }) => {
  await startQuiz(page);
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeDisabled();
  await expect(page.getByText("คำถามที่ 1 / 12")).toBeVisible();
  await page.getByRole("radio").nth(0).check();
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeEnabled();
});

test("going back keeps the earlier answer and the question heading takes focus", async ({ page }) => {
  await startQuiz(page);
  await answer(page, 0, 1);
  await expect(page.getByText("คำถามที่ 2 / 12")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await expect(page.getByText("คำถามที่ 2 / 12")).toBeVisible();
});

test("back from the first scene returns to the start screen", async ({ page }) => {
  await startQuiz(page);
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await expect(page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" })).toBeVisible();
});

test("the vibe question needs a word before it continues", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < 12; i++) await answer(page, i, 1);
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeDisabled();
  await page.getByRole("button", { name: "สบาย" }).click();
  await expect(page.getByRole("button", { name: "สบาย" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "ข้อต่อไป" })).toBeEnabled();
});

test("all second options lead to Kumo (INFP) with the chosen word", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < 12; i++) await answer(page, i, 1);
  await page.getByRole("button", { name: "สบาย" }).click();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await page.getByRole("button", { name: "พบเพื่อนของคุณ" }).click();
  await expect(page).toHaveURL(/\/results\/infp\?vibe=/);
  await expect(page.getByRole("heading", { name: "You feel like Kumo." })).toBeVisible();
});

test("all first options lead to ESTJ", async ({ page }) => {
  await startQuiz(page);
  for (let i = 0; i < 12; i++) await answer(page, i, 0);
  await page.getByRole("button", { name: "อบอุ่น" }).click();
  await page.getByRole("button", { name: "ข้อต่อไป" }).click();
  await page.getByRole("button", { name: "พบเพื่อนของคุณ" }).click();
  await expect(page).toHaveURL(/\/results\/estj\?vibe=/);
});

test("the progress bar fills as questions are answered", async ({ page }) => {
  await startQuiz(page);
  const bar = page.getByRole("progressbar", { name: "ความคืบหน้าคำถาม" });
  await expect(bar).toHaveAttribute("aria-valuenow", "1");
  await answer(page, 0, 0);
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
});
```

หมายเหตุเรื่องข้อ `ESTJ`: ตอบตัวเลือกแรกทุกข้อได้ `E, S, T, J` ตรงกับ `ESTJ` (Aalto)

- [x] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test tests/quiz.spec.ts`
Expected: FAIL (ยังไม่มีหน้า `/quiz`)

- [x] **Step 3: เขียนควิซ**

สร้าง `src/app/quiz/page.tsx`:

```tsx
import Quiz from "@/components/quiz";

export const metadata = { title: "Quiz" };

export default function Page() {
  return (
    <div className="wrap max-w-[680px] pt-6 pb-16 md:pt-10">
      <Quiz />
    </div>
  );
}
```

สร้าง `src/components/quiz.tsx`:

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IconDisc, pillButton } from "@/components/pill-button";
import { calculateType, characters, questions } from "@/lib/data";
import { QUIZ_STEPS, SCENE_PROGRESS, VIBES } from "@/lib/quiz-steps";
import { cn } from "@/lib/utils";

const panel = "rounded-card bg-cream p-6 shadow-ledge md:p-10";
const choice =
  "flex min-h-14 cursor-pointer items-center gap-4 rounded-card-sm border-2 px-5 py-3 text-lead text-ink";
const picked = "border-green bg-clover";
const idle = "border-line bg-paper hover:border-line-strong";
const question =
  "mt-6 mb-6 text-[clamp(24px,3.2vw,32px)] leading-[1.45] outline-none";

export default function Quiz() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [vibe, setVibe] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to the heading when the step changes.
  useEffect(() => {
    if (started) heading.current?.focus();
  }, [step, started]);

  const current = QUIZ_STEPS[step];

  function next() {
    if (current.kind === "question" && answers[current.questionIndex] === undefined) return;
    if (current.kind === "special-vibe" && !vibe) return;
    if (step < QUIZ_STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    const full = Array.from({ length: questions.length }, (_, i) => answers[i] ?? 0);
    const query = vibe ? `?vibe=${encodeURIComponent(vibe)}` : "";
    router.push(`/results/${calculateType(full).toLowerCase()}${query}`);
  }

  function back() {
    if (step > 0) setStep(step - 1);
    else setStarted(false);
  }

  if (!started) {
    return (
      <section className={cn(panel, "grid justify-items-center gap-4 text-center")}>
        <span className="grid size-[160px] place-items-center rounded-full bg-clover">
          <Image
            src={characters[5].image}
            alt=""
            width={155}
            height={155}
            priority
            className="size-[130px] object-contain"
          />
        </span>
        <h1 className="text-[clamp(32px,4.2vw,44px)]">
          เพื่อนตัวไหน
          <br />
          คล้ายคุณอยู่บ้างนะ?
        </h1>
        <p className="text-body">
          12 คำถามสบาย ๆ พร้อมเรื่องราวระหว่างทาง
          <br />
          เลือกสิ่งที่เป็นคุณ แล้วมาพบเพื่อนตัวน้อยกัน
        </p>
        <button
          type="button"
          className={pillButton()}
          onClick={() => {
            setStarted(true);
            setStep(0);
          }}
        >
          เริ่มทำแบบทดสอบ
          <IconDisc>↗</IconDisc>
        </button>
        <p className="text-caption text-ink-muted">
          ใช้เวลาประมาณ 3 นาที · ไม่เก็บคำตอบของคุณ
        </p>
        <p className="mt-6 text-body-sm text-ink-muted">
          แบบทดสอบเพื่อความสนุกและการผ่อนคลายใจ ไม่ใช่การประเมิน
        </p>
      </section>
    );
  }

  const qIndex = current.kind === "question" ? current.questionIndex : -1;
  const filled =
    current.kind === "question"
      ? qIndex + 1
      : current.kind === "special-vibe"
        ? 12
        : (SCENE_PROGRESS[current.id] ?? 0);

  return (
    <section className={panel}>
      <div className="flex items-center justify-between gap-3 text-body-sm text-ink-muted">
        <button
          type="button"
          onClick={back}
          className="min-h-11 rounded-full bg-ink/5 px-4 text-body-sm font-medium text-ink hover:bg-ink/10"
        >
          ← ย้อนกลับ
        </button>
        <span aria-live="polite">
          {current.kind === "question"
            ? `คำถามที่ ${qIndex + 1} / 12`
            : current.kind === "special-vibe"
              ? "คำถามพิเศษ"
              : "เรื่องราวระหว่างทาง"}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="ความคืบหน้าคำถาม"
        aria-valuemin={0}
        aria-valuemax={12}
        aria-valuenow={filled}
        className="mt-5 mb-4 flex gap-1.5"
      >
        {questions.map((_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < filled ? "bg-green" : "bg-ink/10")} />
        ))}
      </div>

      {current.kind === "scene" && (
        <div className="grid justify-items-center gap-3 pt-2 text-center">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-[clamp(20px,3vw,25px)] leading-[1.6] font-semibold whitespace-pre-line outline-none"
          >
            {current.text}
          </h1>
          <p className="text-body-sm">{current.subtext}</p>
          <span className="my-2 grid size-[180px] place-items-center rounded-full bg-clover">
            <Image
              src={current.image}
              alt={current.imageAlt}
              width={170}
              height={170}
              priority
              className="size-[150px] object-contain"
            />
          </span>
          <button type="button" className={pillButton()} onClick={next}>
            {current.buttonText}
            <IconDisc>↗</IconDisc>
          </button>
        </div>
      )}

      {current.kind === "question" && (
        <div>
          <h1 ref={heading} tabIndex={-1} className={question}>
            {questions[qIndex].text}
          </h1>
          <fieldset className="grid gap-3">
            <legend className="sr-only">เลือกคำตอบที่ตรงกับคุณ</legend>
            {questions[qIndex].options.map((option, i) => (
              <label key={option} className={cn(choice, answers[qIndex] === i ? picked : idle)}>
                <input
                  type="radio"
                  name={`question-${qIndex}`}
                  className="size-5 shrink-0 accent-green"
                  checked={answers[qIndex] === i}
                  onChange={() =>
                    setAnswers((prev) => {
                      const copy = [...prev];
                      copy[qIndex] = i;
                      return copy;
                    })
                  }
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className={cn(pillButton(), "mt-7 ml-auto flex")}
            disabled={answers[qIndex] === undefined}
            onClick={next}
          >
            ข้อต่อไป
            <IconDisc>↗</IconDisc>
          </button>
          <p className="mt-6 text-center text-caption text-ink-muted">
            ไม่ต้องคิดมาก เลือกแบบที่รู้สึกเป็นคุณก็พอ
          </p>
        </div>
      )}

      {current.kind === "special-vibe" && (
        <div>
          <h1 ref={heading} tabIndex={-1} className={cn(question, "mb-2 text-center")}>
            {current.text}
          </h1>
          <p className="mb-6 text-center text-body">{current.subtext}</p>
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="เลือกสิ่งที่ขาดไม่ได้ในที่พักใจ">
            {VIBES.map((word) => (
              <button
                key={word}
                type="button"
                aria-pressed={vibe === word}
                onClick={() => setVibe(word)}
                className={cn(
                  "min-h-14 rounded-full border-2 px-4 text-lead text-ink",
                  vibe === word ? cn(picked, "font-semibold text-green-ink") : idle,
                )}
              >
                {word}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={cn(pillButton(), "mt-7 ml-auto flex")}
            disabled={!vibe}
            onClick={next}
          >
            ข้อต่อไป
            <IconDisc>↗</IconDisc>
          </button>
        </div>
      )}
    </section>
  );
}
```

- [x] **Step 4: ตรวจ**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/quiz.spec.ts`
Expected: ผ่านทั้งหมด (เทสต์ผลลัพธ์ปลายทางจะผ่านเมื่อ Task 6 เสร็จ ถ้าล้มเพราะ `/results/...` ยังเป็น 404 ให้ทำ Task 6 แล้วรันซ้ำก่อน commit Task 5)

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "Add quiz with story scenes and vibe question

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 6: `/results/[type]` + `/share/[type]`

**Files:**
- Create: `src/app/results/[type]/page.tsx`, `src/app/share/[type]/page.tsx`, `src/components/share-card.tsx`, `tests/share.spec.ts`

**Interfaces:**
- Consumes: `getCharacter`, `characters`, `isVibe`, `PatternTile`, `houseVars`, `pillButton`, `IconDisc`, `textLink`, `BackButton`, `characterHref`
- Produces: `ShareCard({ character })` (Client): ปุ่ม "ดาวน์โหลด Story Card" ดาวน์โหลด `pawsons-{ชื่อตัวพิมพ์เล็ก}-story.png` ขนาด 1080x1920

- [x] **Step 1: เขียนเทสต์ที่ล้มเหลว**

สร้าง `tests/share.spec.ts`:

```ts
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("result page: name, type, house link, share and retry links", async ({ page }) => {
  await page.goto("/results/infp");
  await expect(page.getByRole("heading", { level: 1, name: "You feel like Kumo." })).toBeVisible();
  await expect(page.getByText("INFP", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Clover House/ })).toHaveAttribute("href", "/houses/clover");
  await expect(page.getByRole("link", { name: "แชร์เพื่อนของคุณ" })).toHaveAttribute("href", "/share/infp");
  await expect(page.getByRole("link", { name: /รู้จัก Kumo/ })).toHaveAttribute("href", "/characters/infp");
  await expect(page.getByRole("link", { name: /ลองทำอีกครั้ง/ })).toHaveAttribute("href", "/quiz");
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
});

test("a known vibe word is shown, anything else is ignored", async ({ page }) => {
  await page.goto("/results/infp?vibe=" + encodeURIComponent("สบาย"));
  await expect(page.getByText("สิ่งที่ขาดไม่ได้ในที่พักใจ")).toBeVisible();
  await page.goto("/results/infp?vibe=" + encodeURIComponent("<b>hack</b>"));
  await expect(page.getByText("สิ่งที่ขาดไม่ได้ในที่พักใจ")).toHaveCount(0);
  await expect(page.getByText("hack")).toHaveCount(0);
});

test("results and share for an unknown type land on the not-found page", async ({ page }) => {
  for (const path of ["/results/zzz", "/share/zzz"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
  }
});

test("the story card downloads as a 1080x1920 PNG named after the friend", async ({ page }) => {
  await page.goto("/share/infp");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลด Story Card" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("pawsons-kumo-story.png");
  const out = "test-results/story-card-infp.png";
  await file.saveAs(out);
  const bytes = readFileSync(out);
  expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect(bytes.readUInt32BE(16)).toBe(1080);
  expect(bytes.readUInt32BE(20)).toBe(1920);
  await expect(page.getByRole("status")).toContainText("บันทึกการ์ดแล้ว");
});

test("a failed card shows a calm Thai message and the button works again", async ({ page }) => {
  await page.route("**/characters/06_INFP.png", (route) => route.abort());
  await page.goto("/share/infp");
  await page.getByRole("button", { name: "ดาวน์โหลด Story Card" }).click();
  await expect(page.getByRole("status")).toContainText("สร้างการ์ดไม่สำเร็จ");
  await expect(page.getByRole("button", { name: "ดาวน์โหลด Story Card" })).toBeEnabled();
});

test("every friend has a result and a share page", async ({ page }) => {
  const types = ["intj","intp","entj","entp","infj","infp","enfj","enfp","istj","isfj","estj","esfj","istp","isfp","estp","esfp"];
  for (const type of types) {
    for (const base of ["results", "share"]) {
      const response = await page.goto(`/${base}/${type}`);
      expect(response?.status(), `${base}/${type}`).toBe(200);
    }
  }
});
```

- [x] **Step 2: รันให้เห็นว่าล้มเหลว**

Run: `npx playwright test tests/share.spec.ts`
Expected: FAIL (ยังไม่มีหน้า) ยกเว้นข้อ unknown type ที่ผ่านแล้ว

- [x] **Step 3: หน้าผลลัพธ์**

สร้าง `src/app/results/[type]/page.tsx`:

```tsx
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { characterHref } from "@/components/character-ui";
import { IconDisc, pillButton, textLink } from "@/components/pill-button";
import { PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, getCharacter } from "@/lib/data";
import { isVibe } from "@/lib/quiz-steps";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const c = getCharacter((await params).type);
  return { title: c ? `${c.name} · ${c.type}` : "Results" };
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ vibe?: string }>;
}) {
  const c = getCharacter((await params).type);
  if (!c) notFound();
  const { vibe } = await searchParams;

  return (
    <div className="wrap max-w-[720px] pt-6 pb-16 md:pt-10">
      <TextTile className="justify-items-center text-center">
        <h1 lang="en" className="text-[clamp(32px,5vw,48px)]">
          You feel like {c.name}.
        </h1>
        <p className="text-lead">{c.tagline}</p>
        {isVibe(vibe) && (
          <p className="rounded-full bg-clover px-4 py-1.5 text-body-sm font-medium text-green-ink">
            สิ่งที่ขาดไม่ได้ในที่พักใจ: <strong>{vibe}</strong>
          </p>
        )}
        <PatternTile
          style={houseVars(c.house)}
          className="relative grid aspect-square w-full max-w-[360px] place-items-center"
        >
          <Image
            src={c.image}
            alt={`${c.name} · ${c.type}`}
            width={480}
            height={480}
            priority
            className="size-[80%] object-contain"
          />
          <span className="absolute right-3 bottom-3 rounded-full bg-cream px-4 py-1.5 text-lead font-semibold text-(--house-ink) shadow-soft">
            {c.type}
          </span>
        </PatternTile>
        <p className="max-w-[44ch] text-body text-ink-soft">{c.description}</p>
        <Link
          href={`/houses/${c.house.id}`}
          className="inline-flex min-h-11 items-center rounded-full bg-paper-soft px-4 text-body-sm font-medium text-ink"
        >
          <span lang="en">{c.house.name} House</span>&nbsp;↗
        </Link>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/share/${c.type.toLowerCase()}`} className={pillButton()}>
            แชร์เพื่อนของคุณ
            <IconDisc>↗</IconDisc>
          </Link>
          <Link href={characterHref(c)} className={pillButton({ variant: "secondary" })}>
            รู้จัก {c.name} ให้มากขึ้น
            <IconDisc>→</IconDisc>
          </Link>
        </div>
        <Link href="/quiz" className={textLink}>
          ลองทำอีกครั้ง
          <span aria-hidden="true">↺</span>
        </Link>
        <p className="text-caption text-ink-muted">
          ผลจากแบบทดสอบเพื่อความสนุก คุณเป็นได้มากกว่าบุคลิกเพียงแบบเดียวเสมอ
        </p>
      </TextTile>
    </div>
  );
}
```

หมายเหตุ: `getByText("INFP", { exact: true })` ในเทสต์ตรงกับ `<span>` ป้ายประเภทเท่านั้น (ชื่อ `<img alt>` ไม่นับ)

- [x] **Step 4: หน้าแชร์และการ์ด**

สร้าง `src/app/share/[type]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import ShareCard from "@/components/share-card";
import { BackButton } from "@/components/paper-ui";
import { characters, getCharacter } from "@/lib/data";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

export const metadata = { title: "Share" };

export default async function Page({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const c = getCharacter(type);
  if (!c) notFound();
  return (
    <div className="wrap page-top pb-16">
      <BackButton href={`/results/${type.toLowerCase()}`} label="กลับไปดูผล" />
      <ShareCard character={c} />
    </div>
  );
}
```

สร้าง `src/components/share-card.tsx`:

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { IconDisc, pillButton, textLink } from "@/components/pill-button";
import { characterHref } from "@/components/character-ui";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";
import Image from "next/image";

const FONT = '"FC Iconic Rounded"';
const INK = "#181818";

async function loadImage(src: string) {
  const img = new window.Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Draw the 1080x1920 story card and return it as a PNG blob. */
async function makeCard(c: Character) {
  await Promise.all([
    document.fonts.load(`400 32px ${FONT}`),
    document.fonts.load(`600 90px ${FONT}`),
  ]);
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.fillStyle = c.house.color;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = `32px ${FONT}`;
  ctx.fillText("A LITTLE PIECE OF ME", 540, 270);
  const title = `I feel like ${c.name}.`;
  ctx.font = `600 90px ${FONT}`;
  const width = ctx.measureText(title).width;
  if (width > 940) ctx.font = `600 ${Math.floor((90 * 940) / width)}px ${FONT}`;
  ctx.fillText(title, 540, 415);

  const art = await loadImage(c.image);
  const scale = Math.min(740 / art.width, 760 / art.height);
  ctx.drawImage(
    art,
    (1080 - art.width * scale) / 2,
    580 + (760 - art.height * scale) / 2,
    art.width * scale,
    art.height * scale,
  );

  ctx.fillStyle = c.house.ink;
  ctx.font = `600 66px ${FONT}`;
  ctx.fillText(c.type, 540, 1450);
  ctx.font = `32px ${FONT}`;
  ctx.fillText(`${c.house.name} House`, 540, 1510);
  ctx.fillStyle = INK;
  ctx.font = `36px ${FONT}`;
  ctx.fillText("A little place to be you.", 540, 1670);

  const logo = await loadImage("/logos/Logo_main.svg");
  ctx.drawImage(logo, 390, 1760, 300, (300 * 215.37) / 1036.38);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Cannot export"))), "image/png"),
  );
}

export default function ShareCard({ character: c }: { character: Character }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save(share: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const blob = await makeCard(c);
      const file = new File([blob], `pawsons-${c.name.toLowerCase()}-story.png`, {
        type: "image/png",
      });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `My Pawson is ${c.name}` });
        setMessage("แชร์การ์ดแล้ว");
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        setMessage("บันทึกการ์ดแล้ว นำภาพไปเลือกใน Instagram Story ได้เลย");
      }
    } catch (error) {
      setMessage(
        error instanceof Error && error.name === "AbortError"
          ? "ยกเลิกการแชร์แล้ว"
          : "สร้างการ์ดไม่สำเร็จ ลองอีกครั้งนะ",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto mt-6 grid max-w-[920px] items-center gap-8 md:grid-cols-2 md:gap-16">
      {/* 9:16 preview of the story card */}
      <div
        style={{ background: c.house.color }}
        className="flex aspect-[9/16] w-[min(320px,100%)] flex-col items-center justify-self-center rounded-card px-5 pt-10 pb-6 text-center"
      >
        <span className="text-caption font-semibold tracking-[2px]">A LITTLE PIECE OF ME</span>
        <h2 lang="en" className="mt-3 text-title text-ink">
          I feel like {c.name}.
        </h2>
        <Image
          src={c.image}
          alt={`${c.name} · ${c.type}`}
          width={240}
          height={240}
          className="mt-6 mb-4 h-[230px] w-full min-h-0 object-contain"
        />
        <strong className="text-title" style={{ color: c.house.ink }}>
          {c.type}
        </strong>
        <p lang="en" className="mt-1 text-body-sm text-ink">{c.house.name} House</p>
        <p className="mt-auto text-body-sm font-semibold text-ink">pawsons</p>
      </div>

      <div className="grid justify-items-start gap-3">
        <h1 className="text-[clamp(32px,4vw,44px)]">
          ส่งต่อมุมเล็ก ๆ
          <br />
          ที่เป็นคุณ
        </h1>
        <p className="text-body">
          เก็บการ์ดของ {c.name} ไว้ หรือส่งให้เพื่อนรู้จักคุณอีกนิด
        </p>
        <p className="text-body-sm text-ink-muted">
          ภาพขนาด 1080 × 1920 พร้อมใช้ใน IG Story บันทึกภาพแล้วอัปโหลดผ่านแอป Instagram
        </p>
        <div className="mt-3 grid w-full gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => save(false)}
            className={cn(pillButton(), "max-md:w-full max-md:whitespace-normal")}
          >
            {busy ? "กำลังสร้างการ์ด…" : "ดาวน์โหลด Story Card"}
            <IconDisc>↓</IconDisc>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => save(true)}
            className={cn(pillButton({ variant: "secondary" }), "max-md:w-full max-md:whitespace-normal")}
          >
            แชร์การ์ด
            <IconDisc>↗</IconDisc>
          </button>
        </div>
        <p role="status" className="min-h-6 text-body-sm">
          {message}
        </p>
        <Link href={characterHref(c)} className={textLink}>
          กลับไปหา {c.name}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  );
}
```

หมายเหตุ: ปุ่ม "กำลังสร้างการ์ด…" ทำให้ชื่อปุ่มเปลี่ยนระหว่างทำงาน เทสต์ที่ตรวจ `toBeEnabled` ของชื่อเดิมจึงรอจนทำงานเสร็จตามธรรมชาติ ย้ายบรรทัด `import Image` ไปไว้กับ import อื่นให้เรียบร้อย

- [x] **Step 5: ตรวจ**

Run: `npm run typecheck && npm run check:design && npx playwright test tests/share.spec.ts tests/quiz.spec.ts`
Expected: ผ่านทั้งหมด ถ้าไฟล์ PNG ได้ขนาดไม่ใช่ 1080x1920 ให้ตรวจ `canvas.width/height` และต้องไม่ใช้ `devicePixelRatio`

- [x] **Step 6: Commit**

```bash
git add -A
git commit -m "Add result and share card pages

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

---

### Task 7: ตรวจรวมทุกเส้นทาง + เอกสาร

**Files:**
- Create: `tests/routes.spec.ts`
- Modify: `DESIGN.md`, `CLAUDE.md`, `README.md`, `scripts/shoot.mjs` (เพิ่มเส้นทาง), `PRODUCT.md` (ถ้าขอบเขตเปลี่ยน)

- [x] **Step 1: เทสต์ทุกเส้นทางบนหลายความกว้าง**

สร้าง `tests/routes.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

const routes = [
  "/",
  "/characters",
  "/characters/infp",
  "/characters/intj",
  "/houses",
  "/houses/clover",
  "/quiz",
  "/results/infp",
  "/results/esfp",
  "/share/infp",
];

test("every public route renders at four widths with one h1 and no sideways scroll", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("main h1").first(), `${width} ${route}`).toBeVisible();
      expect(await page.locator("main h1:visible").count(), `${width} ${route} h1`).toBe(1);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${width} ${route}`).toBeLessThanOrEqual(0);
    }
  }
  expect(errors).toEqual([]);
});

test("not-found pages keep the navigation and a way home", async ({ page }) => {
  for (const route of ["/nope", "/characters/nope", "/houses/nope", "/results/nope"]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(404);
    await expect(page.getByRole("link", { name: "กลับหน้าแรก" }).first()).toBeVisible();
  }
});

test("main navigation reaches characters and houses", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main Navigation" }).getByRole("link", { name: "Paws" }).click();
  await expect(page).toHaveURL(/\/characters$/);
  await expect(page.getByRole("link", { name: "Paws" }).first()).toHaveAttribute("aria-current", "page");
  await page.getByRole("navigation", { name: "Main Navigation" }).getByRole("link", { name: "Houses" }).click();
  await expect(page).toHaveURL(/\/houses$/);
});
```

หมายเหตุ: หน้า `/design` ไม่อยู่ในรายการนี้ (มี h1 ซ้ำจากชิ้นส่วนตัวอย่างแล้วแก้ในเฟส 1)

- [x] **Step 2: รันทั้งหมด**

Run: `npm run typecheck && npm run check:design && npm run test:scripts && npm run build && npm test`
Expected: ผ่านทั้งหมด (`npm test` ต้องรันตอนไม่มี dev server อื่นใช้พอร์ต 3100) `build` ต้องแสดงเส้นทางใหม่ทั้งหมด (`/characters/[type]` ฯลฯ เป็น SSG)

- [x] **Step 3: ตรวจภาพ**

เพิ่มเส้นทางใน `routes` ของ `scripts/shoot.mjs` เป็น `["/", "/design", "/characters", "/characters/infp", "/houses", "/houses/clover", "/quiz", "/results/infp", "/share/infp"]` แล้วรัน `npm run shoot -- phase2` (ขณะ dev server พอร์ต 3100 เปิดอยู่) เปิดอย่างน้อย `home`, `characters`, `characters-infp`, `quiz`, `results-infp` ที่ 375px และ 1280px ตรวจ: (1) ปุ่มหลักไม่ตกบรรทัด (2) รูปตัวละครไม่ถูกตัด (3) ลายบ้านจุดเดียวต่อหน้าจอ (4) bottom nav ไม่บังเนื้อหาท้ายหน้า รายงานข้อที่ผิดตามจริง

- [x] **Step 4: อัปเดตเอกสาร**

- `DESIGN.md`: เพิ่มหัวข้อ "Pages" สั้นๆ ว่าหน้าไหนใช้ชิ้นส่วนใดและลายบ้านอยู่ที่ไหน (หน้าแรก: ช่องตัวละคร, โปรไฟล์ตัวละคร: ภาพ, โปรไฟล์บ้าน: ตรา, ผลลัพธ์: ภาพ) และระบุ `CharacterTile`, `FriendFace`, `Keywords`, `HeroChibis`
- `CLAUDE.md`: เพิ่ม `character-ui.tsx` ในรายการ "Reuse before writing" และบันทึกว่า `HeroChibis` เป็นที่เดียวที่ใช้ GSAP
- `README.md`: เพิ่มรายการเส้นทางที่มี
- `tests`: ไม่มีอะไรเพิ่ม

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "Add route checks, screenshots list and phase 2 docs

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

- [x] **Step 6: รายงานผู้ใช้**

รายงานผลคำสั่งทุกข้อตามจริง ภาพ `test-results/shots/phase2/` รายการ commit สิ่งที่ตัดออกและที่ยังเปิดอยู่ (แกลเลอรี 140MB, เพลงควิซ, ช่องล่างหน้าแรก, ย้ายเนื้อหา 17 และสินค้า 8)

---

## Self-Review

**Spec coverage (เฟส 2 ของสเปก: หน้าแรก, ตัวละคร, บ้าน, ควิซ, ผลลัพธ์, การ์ดแชร์; จบเมื่อทำควิซจนได้ผลและดาวน์โหลดการ์ดได้ และเทสต์ควิซของเดิมผ่าน):**
- หน้าแรก (กระเบื้อง, GSAP ข้อยกเว้นเดียว): Task 4 ✔
- `/characters`, `/characters/[type]`: Task 2 ✔ (แกลเลอรีตัดออก ระบุไว้ในขอบเขต)
- `/houses`, `/houses/[house]`: Task 3 ✔
- `/quiz` (12 ข้อ + ฉาก + คำถามพิเศษ): Task 5 ✔ (เพลงตัดออก ระบุไว้)
- `/results/[type]`, `/share/[type]` PNG 1080x1920: Task 6 ✔
- เทสต์ควิซของเดิม (ทุกตัวละครได้ผลถูก): Task 1 (`majority scoring`) ✔
- ลายบ้านจุดเดียวต่อหน้าจอ: ทดสอบด้วย `.pattern-tile` count ใน Task 2, 3, 4, 6 ✔
- ทุกหน้ามี loading/empty/error: `loading.tsx`/`error.tsx`/`not-found.tsx` ของเฟส 1 ครอบคลุม; ตรวจ not-found ใน Task 2, 3, 6, 7 ✔
- ข้อความไทย ชื่ออังกฤษ ไม่มี em dash: JSON ถูกแทน em dash ใน Task 1 Step 1; `check:design` สแกน `.ts/.tsx` ✔

**Placeholder scan:** ไม่มี TBD โค้ดครบทุกไฟล์ หมายเหตุท้ายบาง Step (ลบ import ที่ไม่ใช้ใน Task 2, รวม import ใน Task 3 และ 6) เป็นการแก้เล็กน้อยที่ผู้ทำต้องทำตามก่อนรัน

**ความสอดคล้องของชื่อ:** `characterHref`, `CharacterTile`, `FriendFace`, `Keywords` (Task 2) ถูกใช้ใน Task 3, 4, 6 ตรงกัน; `getCharacterDetail`/`getHouseDetail` (Task 1) ตรงกับที่ใช้ใน Task 2-3; `QUIZ_STEPS`/`SCENE_PROGRESS`/`VIBES`/`isVibe` (Task 1) ตรงกับ Task 5-6; `calculateType`, `questions` (Task 1) ตรงกับ Task 5; ชื่อ aria (`สำรวจหน้าอื่นใน Pawsons`, `ตัวละครก่อนหน้าและถัดไป`, `เลือกบ้าน`, `ความคืบหน้าคำถาม`) ในเทสต์ตรงกับโค้ด

**Review Focus:** ทั้ง 6 ข้อมีเทสต์ใน task ที่เป็นเจ้าของ (slug ผิด Task 2/3/6, ควิซ Task 5/6, HeroChibis Task 4, การ์ด Task 6, 320px และ h1 Task 7, ตัวละคร 16 ตัว Task 1)
