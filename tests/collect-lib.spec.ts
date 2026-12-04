import { test, expect } from "@playwright/test";
import { buildSlots, type Collectible } from "../src/lib/collect/types";
import { slotAction, slotHint, slotTitle } from "../src/lib/collect/hints";

const rules = [
  "quiz_result",
  "read_count",
  "read_count",
  "read_count",
  "read_all",
  "read_quote",
  "visit_days",
  "visit_days",
  "signup",
  "coming_soon",
  "coming_soon",
  "coming_soon",
];

const catalog: Collectible[] = rules.map((rule, i) => ({
  id: `infp-${i + 1}`,
  character_type: "INFP",
  slot: i + 1,
  name: i === 3 ? null : `Item ${i + 1}`,
  description: null,
  icon: "star",
  image_url: null,
  rule,
  rule_value: 3,
}));

// Shuffled on purpose: buildSlots must order by slot.
const shuffled = [...catalog].reverse();

test("buildSlots gives 12 INFP slots ordered 1 to 12", () => {
  const slots = buildSlots(shuffled, []).get("INFP");
  expect(slots).toHaveLength(12);
  expect(slots!.map((s) => s.item.slot)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test("a progress row with earned_at is earned", () => {
  const slot = buildSlots(catalog, [
    { collectible_id: "infp-1", current: 1, target: 1, earned_at: "2026-11-01T00:00:00Z" },
  ]).get("INFP")![0];
  expect(slot.state).toBe("earned");
  expect(slot.earnedAt).toBe("2026-11-01T00:00:00Z");
});

test("a coming_soon row without earned_at is soon", () => {
  const slot = buildSlots(catalog, []).get("INFP")![9];
  expect(slot.state).toBe("soon");
});

test("a row with no progress is locked at 0 of the target", () => {
  const slot = buildSlots(catalog, []).get("INFP")![1];
  expect(slot.state).toBe("locked");
  expect(slot.current).toBe(0);
  expect(slot.target).toBe(3);
  expect(slot.earnedAt).toBeNull();
});

test("slotHint counts what is left for read_count", () => {
  const slot = buildSlots(catalog, [
    { collectible_id: "infp-2", current: 1, target: 3, earned_at: null },
  ]).get("INFP")![1];
  expect(slotHint(slot, "Kumo", "th")).toBe("อ่านเรื่องของ Kumo อีก 2 เรื่อง");
});

test("slotHint covers the other rules and the earned date", () => {
  const slots = buildSlots(catalog, [
    { collectible_id: "infp-1", current: 1, target: 1, earned_at: "2026-11-01T00:00:00Z" },
  ]).get("INFP")!;
  expect(slotHint(slots[0], "Kumo", "th")).toMatch(/^ได้เมื่อ /);
  expect(slotHint(slots[4], "Kumo", "th")).toBe("อ่านเรื่องของ Kumo ให้ครบ (อีก 3 เรื่อง)");
  expect(slotHint(slots[5], "Kumo", "th")).toBe("อ่านคำคมของ Kumo");
  expect(slotHint(slots[6], "Kumo", "th")).toBe("แวะมาอ่านเรื่องของ Kumo อีก 3 วัน");
  expect(slotHint(slots[8], "Kumo", "th")).toBe("เปิดสมุดครั้งแรก");
  expect(slotHint(slots[9], "Kumo", "th")).toBe("เร็ว ๆ นี้");
  expect(slotHint(slots[4], "Kumo", "en")).toBe("Read every story about Kumo (3 to go)");
  expect(slotHint(slots[9], "Kumo", "en")).toBe("Coming soon");
});

test("slotTitle gives a nameless slot the name of its kind, and a database name wins", () => {
  const slots = buildSlots(catalog, []).get("INFP")!;
  // Slot 4 is read_count 3 without a name.
  expect(slotTitle(slots[3], "th")).toBe("กองหนังสือ");
  expect(slotTitle(slots[3], "en")).toBe("Book stack");
  expect(slotTitle(slots[0], "th")).toBe("Item 1");
  const unknown = { ...slots[3], item: { ...slots[3].item, rule: "something_new" } };
  expect(slotTitle(unknown, "th")).toBe("ของสะสมชิ้นที่ 4");
  expect(slotTitle(unknown, "en")).toBe("Collectible no. 4");
});

test("slotAction points a locked slot to the quiz or to reading", () => {
  const slots = buildSlots(catalog, []).get("INFP")!;
  expect(slotAction(slots[0])).toBe("quiz");
  expect(slotAction(slots[1])).toBe("read");
  expect(slotAction(slots[8])).toBeNull();
  expect(slotAction(slots[9])).toBeNull();
});
