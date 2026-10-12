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
