import type { Slot } from "./types";

export function slotTitle(slot: Slot): string {
  return slot.item.name ?? `ของสะสมชิ้นที่ ${slot.item.slot}`;
}

export function slotHint(slot: Slot, characterName: string): string {
  if (slot.state === "earned" && slot.earnedAt) {
    const date = new Date(slot.earnedAt).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `ได้เมื่อ ${date}`;
  }
  const left = Math.max(slot.target - slot.current, 0);
  switch (slot.item.rule) {
    case "quiz_result":
      return `ทำควิซแล้วได้ผลเป็น ${characterName}`;
    case "read_count":
      return `อ่านเรื่องของ ${characterName} อีก ${left} เรื่อง`;
    case "read_quote":
      return `อ่านคำคมของ ${characterName}`;
    case "read_all":
      return `อ่านเรื่องของ ${characterName} ให้ครบ (อีก ${left} เรื่อง)`;
    case "visit_days":
      return `แวะมาอ่านเรื่องของ ${characterName} อีก ${left} วัน`;
    case "signup":
      return "เปิดสมุดครั้งแรก";
    default:
      return "เร็ว ๆ นี้";
  }
}
