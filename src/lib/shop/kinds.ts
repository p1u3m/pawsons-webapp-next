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

/** The Thai name of a product kind; an unknown kind shows as its code. */
export function kindLabel(kind: string): string {
  return LABELS[kind] ?? kind;
}

/** Every product kind with its Thai name, in menu order (for the admin form). */
export const KINDS = Object.entries(LABELS).map(([value, label]) => ({ value, label }));
