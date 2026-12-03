import { LOCALE, type Lang } from "@/lib/i18n/lang";
import type { Slot } from "./types";

export function slotTitle(slot: Slot, lang: Lang): string {
  if (slot.item.name) return slot.item.name;
  return lang === "en" ? `Collectible no. ${slot.item.slot}` : `ของสะสมชิ้นที่ ${slot.item.slot}`;
}

export function slotHint(slot: Slot, characterName: string, lang: Lang): string {
  const en = lang === "en";
  if (slot.state === "earned" && slot.earnedAt) {
    const date = new Date(slot.earnedAt).toLocaleDateString(LOCALE[lang], {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return en ? `Earned on ${date}` : `ได้เมื่อ ${date}`;
  }
  const left = Math.max(slot.target - slot.current, 0);
  const stories = (n: number) => (n === 1 ? "story" : "stories");
  switch (slot.item.rule) {
    case "quiz_result":
      return en ? `Take the quiz and get ${characterName}` : `ทำควิซแล้วได้ผลเป็น ${characterName}`;
    case "read_count":
      return en
        ? `Read ${left} more ${stories(left)} about ${characterName}`
        : `อ่านเรื่องของ ${characterName} อีก ${left} เรื่อง`;
    case "read_quote":
      return en ? `Read ${characterName}'s quote` : `อ่านคำคมของ ${characterName}`;
    case "read_all":
      return en
        ? `Read every story about ${characterName} (${left} to go)`
        : `อ่านเรื่องของ ${characterName} ให้ครบ (อีก ${left} เรื่อง)`;
    case "visit_days":
      return en
        ? `Come back to read about ${characterName} on ${left} more ${left === 1 ? "day" : "days"}`
        : `แวะมาอ่านเรื่องของ ${characterName} อีก ${left} วัน`;
    case "signup":
      return en ? "Open the book for the first time" : "เปิดสมุดครั้งแรก";
    default:
      return en ? "Coming soon" : "เร็ว ๆ นี้";
  }
}
