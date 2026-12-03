const LABELS: Record<string, string> = {
  sticker: "สติ๊กเกอร์",
  postcard: "โปสการ์ด",
  plush: "ตุ๊กตา",
  mug: "แก้วมัค",
  bottle: "กระบอกน้ำ",
  stationery: "เครื่องเขียน",
  phone: "ของใช้มือถือ",
  keychain: "พวงกุญแจและของสะสม",
  bag: "กระเป๋าและร่ม",
  apparel: "เสื้อผ้าและของสวมใส่",
  desk: "ของใช้บนโต๊ะ",
  home: "ของใช้ในบ้าน",
};

const LABELS_EN: Record<string, string> = {
  sticker: "Stickers",
  postcard: "Postcards",
  plush: "Plush",
  mug: "Mugs",
  bottle: "Bottles",
  stationery: "Stationery",
  phone: "Phone accessories",
  keychain: "Keychains and collectibles",
  bag: "Bags and umbrellas",
  apparel: "Clothes and wearables",
  desk: "Desk things",
  home: "Home things",
};

/** The name of a product kind in Thai or English; an unknown kind shows as its code. */
export function kindLabel(kind: string, lang: "th" | "en" = "th"): string {
  return (lang === "en" ? LABELS_EN[kind] : undefined) ?? LABELS[kind] ?? kind;
}

/** Every product kind with its Thai name, in menu order (for the admin form). */
export const KINDS = Object.entries(LABELS).map(([value, label]) => ({ value, label }));
