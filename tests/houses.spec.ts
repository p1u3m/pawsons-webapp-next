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

test("house picker: one card per house in its own colour, sigil above the name", async ({
  page,
}) => {
  await page.goto("/houses");
  const cards = page.getByRole("navigation", { name: "เลือกบ้าน" }).locator("[data-house-card]");
  await expect(cards).toHaveCount(4);
  const colours = new Set<string>();
  for (const card of await cards.all()) {
    await expect(card.locator("img")).toHaveCount(1);
    // The house colour sits behind the sigil; the words below are on white.
    colours.add(
      await card
        .locator("span")
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    );
    // No round sigil disc any more: the card is a rounded rectangle, not a circle.
    const { w, r } = await card.evaluate((el) => ({
      w: el.getBoundingClientRect().width,
      r: parseFloat(getComputedStyle(el).borderTopLeftRadius),
    }));
    expect(r).toBeLessThan(w / 2);
    const sigil = (await card.locator("img").boundingBox())!;
    const name = (await card.locator("span[lang=en]").boundingBox())!;
    expect(name.y).toBeGreaterThanOrEqual(sigil.y + sigil.height - 1);
    expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(colours.size).toBe(4);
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
