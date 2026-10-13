const LABELS: Record<string, string> = {
  sticker: "สติ๊กเกอร์",
  postcard: "โปสการ์ด",
};

/** The Thai name of a product kind; an unknown kind shows as its code. */
export function kindLabel(kind: string): string {
  return LABELS[kind] ?? kind;
}
