import { test, expect } from "@playwright/test";
import { characters } from "../src/lib/data";
import { bangkokDay, pickForDay } from "../src/lib/daily";
import { GREETINGS, greetingFor } from "../src/lib/greetings";

test("the day turns at midnight in Bangkok, not UTC", () => {
  // 23:30 and 00:30 Bangkok time on the 1st and 2nd of December 2026.
  const late = bangkokDay(new Date("2026-12-01T16:30:00Z"));
  const early = bangkokDay(new Date("2026-12-01T17:30:00Z"));
  expect(early - late).toBe(1);
});

test("pickForDay walks the list a step a day and wraps around", () => {
  const list = ["a", "b", "c", "d", "e"];
  expect(pickForDay(list, 0)).toEqual(["a"]);
  expect(pickForDay(list, 6)).toEqual(["b"]);
  expect(pickForDay(list, 1, 2)).toEqual(["c", "d"]);
  expect(pickForDay(list, 2, 2)).toEqual(["e", "a"]);
  expect(pickForDay(["only"], 9, 2)).toEqual(["only"]);
  expect(pickForDay([], 3, 2)).toEqual([]);
  // Two days in a row never show the same pair.
  expect(pickForDay(list, 3, 2)).not.toEqual(pickForDay(list, 4, 2));
});

test("every character greets for morning, day and night, in Thai and English without em dashes", () => {
  for (const c of characters) {
    const lines = GREETINGS[c.type];
    expect(lines, c.type).toBeTruthy();
    for (const line of [lines.morning, lines.day, lines.night]) {
      for (const text of [line.th, line.en]) {
        expect(text.length, c.type).toBeGreaterThan(5);
        expect(text, c.type).not.toMatch(/[—–]/);
      }
      expect(line.th, c.type).toMatch(/[฀-๿]/);
      expect(line.en, c.type).not.toMatch(/[฀-๿]/);
    }
  }
  expect(greetingFor("INTJ", 7, "th")).toBe(GREETINGS.INTJ.morning.th);
  expect(greetingFor("INTJ", 14, "en")).toBe(GREETINGS.INTJ.day.en);
  expect(greetingFor("INTJ", 23, "th")).toBe(GREETINGS.INTJ.night.th);
  expect(greetingFor("INTJ", 3, "en")).toBe(GREETINGS.INTJ.night.en);
});
