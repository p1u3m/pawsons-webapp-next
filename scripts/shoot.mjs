import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const label = process.argv[2] ?? "current";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const routes = [
  "/",
  "/design",
  "/characters",
  "/characters/infp",
  "/houses",
  "/houses/clover",
  "/quiz",
  "/results/infp",
  "/share/infp",
];
const sizes = [
  { name: "m375", width: 375, height: 812 },
  { name: "d1280", width: 1280, height: 900 },
];

const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const size of sizes) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
    });
    const page = await context.newPage();
    for (const route of routes) {
      const dir = `test-results/shots/${label}`;
      await mkdir(dir, { recursive: true });
      const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
      await page.goto(base + route, { waitUntil: "networkidle" });
      await page.screenshot({ path: `${dir}/${name}-${size.name}.png`, fullPage: true });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(`shots saved in test-results/shots/${label}`);
