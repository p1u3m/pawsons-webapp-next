import { test, expect } from "@playwright/test";
import { buildGallery } from "../src/lib/shop/gallery";

const BASE = "https://example.supabase.co";
const prefix = `${BASE}/storage/v1/object/public/shop-product-images/`;
const build = (title: string, main: string | null, extra: string[]) =>
  buildGallery(title, main, extra, BASE);

test("the main picture comes first, then the extra ones in the order given", () => {
  const images = build("INFP · Sticker", "infp/main.jpg", ["infp/extra-1.jpg", "infp/extra-2.png"]);
  expect(images.map((i) => i.src)).toEqual([
    `${prefix}infp/main.jpg`,
    `${prefix}infp/extra-1.jpg`,
    `${prefix}infp/extra-2.png`,
  ]);
});

test("alt text: the title for the first picture, then 'รูปที่ N จาก M'", () => {
  const images = build("INFP · Sticker", "a.jpg", ["b.jpg", "c.jpg"]);
  expect(images.map((i) => i.alt)).toEqual([
    "INFP · Sticker",
    "INFP · Sticker รูปที่ 2 จาก 3",
    "INFP · Sticker รูปที่ 3 จาก 3",
  ]);
});

test("a product with no main picture still shows its extras, and one with nothing shows none", () => {
  expect(build("T", null, ["x.jpg", "y.jpg"])).toHaveLength(2);
  expect(build("T", null, [])).toEqual([]);
  expect(build("T", "", [])).toEqual([]);
});

test("a path with spaces or unusual characters is encoded in the address", () => {
  const [image] = build("T", "my slug/a b.jpg", []);
  expect(image.src).toBe(`${prefix}my%20slug/a%20b.jpg`);
});

test("without a Supabase address no picture can be built, so none are shown", () => {
  expect(buildGallery("T", "a.jpg", ["b.jpg"], "")).toEqual([]);
});
