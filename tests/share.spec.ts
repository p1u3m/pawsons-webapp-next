import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("result page: name, type, house link, share and retry links", async ({ page }) => {
  await page.goto("/results/infp");
  await expect(page.getByRole("heading", { level: 1, name: "You feel like Kumo." })).toBeVisible();
  await expect(page.getByText("INFP", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Clover House/ })).toHaveAttribute("href", "/houses/clover");
  await expect(page.getByRole("link", { name: "แชร์เพื่อนของคุณ" })).toHaveAttribute("href", "/share/infp");
  await expect(page.getByRole("link", { name: /รู้จัก Kumo/ })).toHaveAttribute("href", "/characters/infp");
  await expect(page.getByRole("link", { name: /ลองทำอีกครั้ง/ })).toHaveAttribute("href", "/quiz");
  await expect(page.locator(".pattern-tile")).toHaveCount(1);
});

test("a known vibe word is shown, anything else is ignored", async ({ page }) => {
  await page.goto("/results/infp?vibe=" + encodeURIComponent("สบาย"));
  await expect(page.getByText("สิ่งที่ขาดไม่ได้ในที่พักใจ")).toBeVisible();
  await page.goto("/results/infp?vibe=" + encodeURIComponent("<b>hack</b>"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("สิ่งที่ขาดไม่ได้ในที่พักใจ")).toHaveCount(0);
  await expect(page.getByText("hack")).toHaveCount(0);
});

test("results and share for an unknown type land on the not-found page", async ({ page }) => {
  for (const path of ["/results/zzz", "/share/zzz"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { name: "ดูเหมือนเราจะหลงทางนิดหน่อย" })).toBeVisible();
  }
});

test("the story card downloads as a 1080x1920 PNG named after the friend", async ({ page }) => {
  await page.goto("/share/infp");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลด Story Card" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("pawsons-kumo-story.png");
  const out = "test-results/story-card-infp.png";
  await file.saveAs(out);
  const bytes = readFileSync(out);
  expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect(bytes.readUInt32BE(16)).toBe(1080);
  expect(bytes.readUInt32BE(20)).toBe(1920);
  await expect(page.getByRole("status")).toContainText("บันทึกการ์ดแล้ว");
});

test("a failed card shows a calm Thai message and the button works again", async ({ page }) => {
  await page.route("**/characters/06_INFP.png", (route) => route.abort());
  await page.goto("/share/infp");
  await page.getByRole("button", { name: "ดาวน์โหลด Story Card" }).click();
  await expect(page.getByRole("status")).toContainText("สร้างการ์ดไม่สำเร็จ");
  await expect(page.getByRole("button", { name: "ดาวน์โหลด Story Card" })).toBeEnabled();
});

test("every friend has a result and a share page", async ({ page }) => {
  const types = ["intj","intp","entj","entp","infj","infp","enfj","enfp","istj","isfj","estj","esfj","istp","isfp","estp","esfp"];
  for (const type of types) {
    for (const base of ["results", "share"]) {
      const response = await page.goto(`/${base}/${type}`);
      expect(response?.status(), `${base}/${type}`).toBe(200);
    }
  }
});

test("a missing logo does not stop the card: it downloads without it", async ({ page }) => {
  await page.route("**/logos/Logo_main.svg", (route) => route.abort());
  await page.goto("/share/infp");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลด Story Card" }).click();
  expect((await download).suggestedFilename()).toBe("pawsons-kumo-story.png");
});

test("when the phone refuses to share, the card is downloaded instead", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", {
      value: () => Promise.reject(new DOMException("no activation", "NotAllowedError")),
    });
  });
  await page.goto("/share/infp");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "แชร์การ์ด" }).click();
  expect((await download).suggestedFilename()).toBe("pawsons-kumo-story.png");
  await expect(page.getByRole("status")).toContainText("บันทึกการ์ดแล้ว");
});

test("share is called straight from the click once the card is ready", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shared: number }).shared = 0;
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", {
      // Real phones need the click's activation: only allow a share with it.
      value: () => {
        if (!navigator.userActivation.isActive)
          return Promise.reject(new DOMException("no activation", "NotAllowedError"));
        (window as unknown as { shared: number }).shared++;
        return Promise.resolve();
      },
    });
  });
  await page.goto("/share/infp");
  await expect(page.getByRole("button", { name: "แชร์การ์ด" })).toHaveAttribute("data-ready", "true");
  await page.getByRole("button", { name: "แชร์การ์ด" }).click();
  await expect(page.getByRole("status")).toContainText("แชร์การ์ดแล้ว");
  expect(await page.evaluate(() => (window as unknown as { shared: number }).shared)).toBe(1);
});
