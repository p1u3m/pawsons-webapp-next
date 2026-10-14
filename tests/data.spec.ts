import { existsSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { characters, getCharacter, houses } from "../src/lib/data";
import { getCharacterDetail, getHouseDetail } from "../src/lib/details";
import { DIMENSIONS, QUIZ_QUESTIONS, scoreQuiz } from "../src/lib/quiz-config";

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
    expect(pub(`houses/emblems/${h.id}.webp`), `emblem ${h.id}`).toBe(true);
    expect(pub(`patterns/house-${h.id}.svg`), h.id).toBe(true);
    expect(getHouseDetail(h.id).keywords.length, h.id).toBeGreaterThan(0);
  }
});

test("quiz config: 7 questions, two options each, every dimension asked", () => {
  expect(QUIZ_QUESTIONS).toHaveLength(7);
  expect(new Set(QUIZ_QUESTIONS.map((q) => q.id)).size).toBe(7);
  for (const q of QUIZ_QUESTIONS) {
    expect(q.options).toHaveLength(2);
    const pair = DIMENSIONS.find((d) => (d as readonly string[]).includes(q.options[0].letter));
    expect(pair, q.id).toBeTruthy();
    // The first option votes for the first letter of its pair, the second for the other.
    expect([q.options[0].letter, q.options[1].letter], q.id).toEqual([...pair!]);
  }
  for (const pair of DIMENSIONS) {
    const asked = QUIZ_QUESTIONS.filter((q) =>
      (pair as readonly string[]).includes(q.options[0].letter),
    );
    expect(asked.length, pair.join("/")).toBeGreaterThanOrEqual(1);
  }
});

test("scoring reaches every character, and a tie goes to the later question", () => {
  for (const c of characters) {
    const answers = QUIZ_QUESTIONS.map((q) =>
      q.options[0].letter ===
      c.type[DIMENSIONS.findIndex((d) => (d as readonly string[]).includes(q.options[0].letter))]
        ? 0
        : 1,
    );
    expect(scoreQuiz(answers), c.type).toBe(c.type);
  }
  const ei = QUIZ_QUESTIONS.map((q, i) => ({ q, i })).filter(
    ({ q }) => q.options[0].letter === "E",
  );
  expect(ei.length).toBeGreaterThanOrEqual(2);
  const base = QUIZ_QUESTIONS.map(() => 0);
  const [first, second] = [ei[0].i, ei[ei.length - 1].i];
  if (ei.length === 2) {
    expect(scoreQuiz(base.map((a, i) => (i === first ? 0 : i === second ? 1 : a)))[0]).toBe("I");
    expect(scoreQuiz(base.map((a, i) => (i === first ? 1 : i === second ? 0 : a)))[0]).toBe("E");
  }
  expect(() => scoreQuiz([0, 1])).toThrow();
  expect(() => scoreQuiz(Array(QUIZ_QUESTIONS.length).fill(2))).toThrow();
});

test("scoring follows any list of questions, so the quiz can grow", () => {
  const letters = ["E", "S", "T", "J"] as const;
  const other = ["I", "N", "F", "P"] as const;
  const four = letters.map((l, i) => ({
    id: l,
    text: l,
    options: [
      { label: l, letter: l },
      { label: other[i], letter: other[i] },
    ],
  })) as unknown as typeof QUIZ_QUESTIONS;
  expect(scoreQuiz([0, 0, 0, 0], four)).toBe("ESTJ");
  expect(scoreQuiz([1, 1, 1, 1], four)).toBe("INFP");
  expect(scoreQuiz([1, 0, 1, 0], four)).toBe("ISFJ");
});
