import raw from "./character-details.json";
import sections from "./character-sections.json";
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

export const sectionKinds = {
  why: { en: "The Why", th: "ทำไมเขาถึงเป็นแบบนี้" },
  vibe: { en: "The Vibe", th: "อยู่ด้วยแล้วรู้สึกยังไง" },
  best: { en: "At Their Best", th: "เวลาที่เขาเจิดจรัส" },
  catch: { en: "The Catch", th: "แต่ก็มีด้านนั้น" },
  myth: { en: "Common Myth", th: "เรื่องที่คนเข้าใจเขาผิด" },
} as const;

export type SectionKind = keyof typeof sectionKinds;

/** The four picture cards of one character, in picture order (`extra/TYPE-1..4.webp`). */
export function getCharacterSections(type: string) {
  const list = sections[type.toUpperCase() as keyof typeof sections];
  return list.map((s, i) => ({
    kind: s.kind as SectionKind,
    text: s.text,
    textEn: s.text_en,
    image: `/characters/reference/extra/${type.toUpperCase()}-${i + 1}`,
  }));
}
