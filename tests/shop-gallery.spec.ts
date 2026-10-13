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

test.describe("gallery on the design page", () => {
  test("one thumbnail per picture, the first one on, and the big strip holds every picture", async ({
    page,
  }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const thumbs = demo.getByRole("button", { name: /^ดูรูปที่/ });
    await expect(thumbs).toHaveCount(3);
    await expect(thumbs.nth(0)).toHaveAttribute("aria-pressed", "true");
    await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "false");
    await expect(demo.getByRole("list", { name: "รูปสินค้า" }).getByRole("listitem")).toHaveCount(
      3,
    );
  });

  test("pressing a thumbnail moves the big strip to that picture, with no animation", async ({
    page,
  }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const strip = demo.getByRole("list", { name: "รูปสินค้า" });
    const thumbs = demo.getByRole("button", { name: /^ดูรูปที่/ });
    await thumbs.nth(2).click();
    await expect(thumbs.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(thumbs.nth(0)).toHaveAttribute("aria-pressed", "false");
    const { left, width } = await strip.evaluate((el) => ({
      left: el.scrollLeft,
      width: el.clientWidth,
    }));
    expect(Math.round(left / width)).toBe(2);
  });

  test("scrolling the strip by hand updates the thumbnail", async ({ page }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const strip = demo.getByRole("list", { name: "รูปสินค้า" });
    await strip.evaluate((el) => el.scrollTo({ left: el.clientWidth, behavior: "auto" }));
    await expect(demo.getByRole("button", { name: /^ดูรูปที่ 2/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("thumbnails work from the keyboard and are at least 44px to touch", async ({ page }) => {
    await page.goto("/design");
    const demo = page.getByTestId("gallery-demo");
    const thumbs = demo.getByRole("button", { name: /^ดูรูปที่/ });
    await thumbs.nth(1).focus();
    await page.keyboard.press("Enter");
    await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "true");
    const box = await thumbs.nth(1).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test("six thumbnails wrap inside a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/design");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
