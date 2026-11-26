import { test, expect } from "@playwright/test";

test("/houses shows four houses with their four members", async ({ page }) => {
  await page.goto("/houses");
  await expect(page.getByRole("heading", { level: 1, name: "บ้านไหนที่เป็นคุณ" })).toBeVisible();
  const sections = page.locator("main section[id]");
  await expect(sections).toHaveCount(4);
  for (const section of await sections.all()) {
    await expect(section.locator('a[href^="/characters/"]')).toHaveCount(4);
  }
  await expect(page.locator(".pattern-tile")).toHaveCount(0);
});

test("the house picker jumps to its section", async ({ page }) => {
  await page.goto("/houses");
  await page
    .getByRole("navigation", { name: "เลือกบ้าน" })
    .getByRole("link", { name: /Dandelion/ })
    .click();
  await expect(page).toHaveURL(/#dandelion$/);
});

test("house profile: name, members, one pattern tile, link to the quiz", async ({ page }) => {
  await page.goto("/houses/clover");
  await expect(page.getByRole("heading", { level: 1, name: "Clover House" })).toBeVisible();
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
  await expect(
    page.getByRole("region", { name: /สมาชิกบ้าน Clover/ }).locator('a[href^="/characters/"]'),
  ).toHaveCount(4);
  await expect(page.getByRole("link", { name: "ค้นหาเพื่อนของคุณ" })).toHaveAttribute(
    "href",
    "/quiz",
  );
});

test("every house profile renders", async ({ page }) => {
  for (const id of ["lavender", "clover", "forget-me-not", "dandelion"]) {
    const response = await page.goto(`/houses/${id}`);
    expect(response?.status(), id).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), id).toContainText("House");
  }
});

test("an unknown house lands on the not-found page", async ({ page }) => {
  const response = await page.goto("/houses/zzz");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
});

test("house picker: each sigil sits inside a circle", async ({ page }) => {
  await page.goto("/houses");
  const circles = page
    .getByRole("navigation", { name: "เลือกบ้าน" })
    .locator("[data-sigil-circle]");
  await expect(circles).toHaveCount(4);
  for (const circle of await circles.all()) {
    await expect(circle.locator("img")).toHaveCount(1);
    const { w, h, r, sw } = await circle.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const img = el.querySelector("img")!.getBoundingClientRect();
      return {
        w: box.width,
        h: box.height,
        r: parseFloat(getComputedStyle(el).borderTopLeftRadius),
        sw: img.width,
      };
    });
    expect(Math.abs(w - h)).toBeLessThan(1);
    expect(r).toBeGreaterThanOrEqual(w / 2);
    expect(sw).toBeLessThan(w);
  }
});

test("each house's group title is a pill to the right of its name", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/houses");
  const groups: Record<string, string> = {
    lavender: "THE VISIONARIES",
    clover: "THE VELVETEENS",
    "forget-me-not": "THE VIGILS",
    dandelion: "THE VOYAGEURS",
  };
  for (const [id, title] of Object.entries(groups)) {
    const section = page.locator(`main section#${id}`);
    const name = section.getByRole("heading", { level: 2 });
    const pill = section.getByText(title, { exact: true });
    await expect(pill).toHaveCount(1);
    const n = (await name.boundingBox())!;
    const p = (await pill.boundingBox())!;
    expect(p.x, id).toBeGreaterThanOrEqual(n.x + n.width - 1);
    expect(Math.abs(p.y + p.height / 2 - (n.y + n.height / 2)), id).toBeLessThan(20);
    expect(
      await pill.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius)),
      id,
    ).toBeGreaterThanOrEqual(p.height / 2);
    // The title is not repeated as a loose line under the name.
    expect(await name.textContent(), id).not.toContain(title);
  }
});

test("house picker: just circles, no square card around them", async ({ page }) => {
  await page.goto("/houses");
  const links = page.getByRole("navigation", { name: "เลือกบ้าน" }).getByRole("link");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(link).toHaveCSS("box-shadow", "none");
    const circle = link.locator("[data-sigil-circle]");
    expect(await circle.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(
      "rgba(0, 0, 0, 0)",
    );
    // The name sits under the circle.
    const c = (await circle.boundingBox())!;
    const name = (await link.locator("span[lang=en]").boundingBox())!;
    expect(name.y).toBeGreaterThanOrEqual(c.y + c.height - 1);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test("house picker: every circle has the same white background, whatever the house", async ({
  page,
}) => {
  await page.goto("/houses");
  const circles = page
    .getByRole("navigation", { name: "เลือกบ้าน" })
    .locator("[data-sigil-circle]");
  await expect(circles).toHaveCount(4);
  for (const circle of await circles.all()) {
    await expect(circle).toHaveCSS("background-color", "rgb(255, 254, 251)");
  }
});
