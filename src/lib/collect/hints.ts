import { LOCALE, type Lang } from "@/lib/i18n/lang";
import type { Slot } from "./types";

/** A name for each kind of slot, until the catalog gives the item a name of its own. */
function defaultName(slot: Slot): { th: string; en: string } | null {
  const { rule, rule_value: n } = slot.item;
  switch (rule) {
    case "quiz_result":
      return { th: "ประกายแรกพบ", en: "First spark" };
    case "read_count":
      if (n === 1) return { th: "เรื่องแรก", en: "First story" };
      if (n === 3) return { th: "กองหนังสือ", en: "Book stack" };
      return { th: "ที่คั่นคู่ใจ", en: "Trusty bookmark" };
    case "read_all":
      return { th: "ถ้วยนักอ่าน", en: "Reader's trophy" };
    case "read_quote":
      return { th: "คำคมโดนใจ", en: "A quote to keep" };
    case "visit_days":
      return n && n >= 7
        ? { th: "เพื่อนประจำ 7 วัน", en: "Seven-day friend" }
        : { th: `แวะมา ${n ?? 3} วัน`, en: `${n ?? 3} days of visits` };
    case "signup":
      return { th: "ของขวัญต้อนรับ", en: "Welcome gift" };
    case "coming_soon":
      return { th: "ล็อคอยู่", en: "Locked" };
    default:
      return null;
  }
}

export function slotTitle(slot: Slot, lang: Lang): string {
  if (slot.item.name) return slot.item.name;
  const name = defaultName(slot);
  if (name) return name[lang];
  return lang === "en" ? `Collectible no. ${slot.item.slot}` : `ของสะสมชิ้นที่ ${slot.item.slot}`;
}

/** Where to go to earn a locked slot: the character's stories, or the quiz. */
export function slotAction(slot: Slot): "read" | "quiz" | null {
  if (slot.state !== "locked") return null;
  if (slot.item.rule === "quiz_result") return "quiz";
  if (["read_count", "read_quote", "read_all", "visit_days"].includes(slot.item.rule))
    return "read";
  return null;
}

/** How close a locked slot is, 0 to 1. */
export function slotShare(slot: Slot): number {
  return slot.target > 0 ? Math.min(slot.current / slot.target, 1) : 0;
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
