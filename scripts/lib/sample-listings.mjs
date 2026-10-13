// Rows for trying out long lists. Every row carries a marker, so they can be removed and nothing else.
export const SAMPLE_PRODUCT_PREFIX = "sample-";
export const SAMPLE_POST_PREFIX = "[ตัวอย่าง]";

const TYPES = [
  "INTJ",
  "INTP",
  "ENTJ",
  "ENTP",
  "INFJ",
  "INFP",
  "ENFJ",
  "ENFP",
  "ISTJ",
  "ISFJ",
  "ESTJ",
  "ESFJ",
  "ISTP",
  "ISFP",
  "ESTP",
  "ESFP",
];

/** `count` sample products without pictures. They are test products: they cannot be bought in live mode. */
export function sampleProducts(count = 24) {
  return Array.from({ length: count }, (_, i) => {
    const type = TYPES[i % TYPES.length];
    const sticker = i % 2 === 0;
    return {
      slug: `${SAMPLE_PRODUCT_PREFIX}${String(i + 1).padStart(2, "0")}-${type.toLowerCase()}-${sticker ? "sticker" : "postcard"}`,
      title: `${type} · ${sticker ? "Sticker" : "Postcard"} (ตัวอย่าง)`,
      description: "ข้อมูลตัวอย่างสำหรับดูหน้ารายการยาว ๆ",
      kind: sticker ? "sticker" : "postcard",
      character_type: type,
      price_satang: sticker ? 5900 : 7900,
      stock_qty: 20,
      active: true,
      is_test: true,
      sort_order: 200 + i,
      image_path: null,
    };
  });
}

/** `count` sample posts without a cover, in the given categories, in Thai and English. */
export function samplePosts(categorySlugs, count = 14) {
  if (categorySlugs.length === 0) {
    throw new Error("need at least one category to put sample posts in");
  }
  return Array.from({ length: count }, (_, i) => {
    const english = i % 3 === 0;
    return {
      category: categorySlugs[i % categorySlugs.length],
      character_type: TYPES[(i * 5) % TYPES.length],
      situation_no: null,
      title: `${SAMPLE_POST_PREFIX} ${english ? `Sample story ${i + 1}` : `เรื่องตัวอย่างที่ ${i + 1}`}`,
      body_1: english
        ? "A sample story for trying out long lists."
        : "เรื่องตัวอย่างสำหรับดูหน้ารายการยาว ๆ",
      body_2: null,
      quote_author: null,
      cover_image_url: null,
      language: english ? "en" : "th",
    };
  });
}

export const isSampleProduct = (row) =>
  typeof row.slug === "string" &&
  row.slug.startsWith(SAMPLE_PRODUCT_PREFIX) &&
  row.is_test === true;

export const isSamplePost = (row) =>
  typeof row.title === "string" && row.title.startsWith(SAMPLE_POST_PREFIX);
