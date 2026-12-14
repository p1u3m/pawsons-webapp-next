import { getCharacter, houses } from "@/lib/data";
import { FINCH_THEMES, HOUSE_THEMES, type FinchTabId, type HouseId } from "./finch-shared";

/** The theme of one page: its section, the house (if any) and the colours. */
export interface FinchPageTheme {
  tab: FinchTabId;
  house: HouseId | null;
  bar: string;
  page: string;
  soft: string;
}

/**
 * Which section a path belongs to and which colours it wears: the section's own, or its house's
 * on a house page and on the page of one of that house's characters. `base` is the prefix the
 * site lives under ("" for the real site, "/lab/finch" for the sandbox).
 */
export function resolveFinchTheme(pathname: string, base = ""): FinchPageTheme {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  const [section, id] = rest.split("/").filter(Boolean);

  let tab: FinchTabId = "home";
  let house: HouseId | null = null;
  if (section === "map") {
    tab = "map";
  } else if (section === "together") {
    tab = "together";
  } else if (section === "characters") {
    // Characters and houses are reached from the map.
    tab = "map";
    house = (id && getCharacter(id)?.house.id) || null;
  } else if (section === "houses") {
    tab = "map";
    house = houses.find((h) => h.id === id)?.id ?? null;
  } else if (section === "collectibles") {
    // The books belong to the account; one character's book wears that character's house.
    tab = "account";
    house = (id && getCharacter(id)?.house.id) || null;
  } else if (section === "results") {
    // A quiz result wears the house of the character it found.
    house = (id && getCharacter(id)?.house.id) || null;
  } else if (section === "contents" || section === "shop" || section === "account") {
    tab = section;
  }

  const base_ = FINCH_THEMES[tab];
  const h = house ? HOUSE_THEMES[house] : null;
  return {
    tab,
    house,
    bar: h?.bar ?? base_.bar,
    page: h?.page ?? base_.page,
    soft: h?.soft ?? "#ffffff",
  };
}
