import { test, expect } from "@playwright/test";
import { relations } from "../src/lib/character-relations";
import { characters, getCharacter } from "../src/lib/data";

test("every friend has a pair, an opposite and a blind-spot friend from other houses", () => {
  for (const c of characters) {
    const entry = relations[c.type];
    expect(entry, c.type).toBeTruthy();
    const types = Object.values(entry).map((r) => r.type);
    expect(new Set(types).size, `${c.type} repeats a friend`).toBe(3);
    for (const [kind, r] of Object.entries(entry)) {
      const other = getCharacter(r.type);
      expect(other, `${c.type} ${kind}`).toBeTruthy();
      expect(other!.house.id, `${c.type} ${kind} is in the same house`).not.toBe(c.house.id);
      expect(r.why, `${c.type} ${kind} names ${other!.name}`).toContain(other!.name);
      expect(r.why).not.toContain("—");
      expect(r.whyEn, `${c.type} ${kind} in English`).toContain(other!.name);
      expect(r.whyEn).not.toMatch(/[—฀-๿]/);
    }
  }
});
