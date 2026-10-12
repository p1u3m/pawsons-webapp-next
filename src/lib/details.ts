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
