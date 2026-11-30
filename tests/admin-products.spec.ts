import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { adminClient } from "./helpers/admin";
import { useAdminAndMember } from "./helpers/test-admin";
import { signInBrowser } from "./helpers/test-user";

const users = useAdminAndMember();
const slug = `e2e-${randomUUID().slice(0, 8)}`;
const title = `E2E Product ${slug.slice(4)}`;

test.afterAll(async () => {
  const db = adminClient();
  if (!db) return;
  const { data } = await db.storage.from("shop-product-images").list(slug);
  if (data?.length) {
    await db.storage.from("shop-product-images").remove(data.map((f) => `${slug}/${f.name}`));
  }
  await db.from("shop_products").delete().eq("slug", slug);
});

test("an admin adds a product with a picture, edits its stock and the shop shows it", async ({
  page,
  context,
}) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/products");
  await page.getByRole("link", { name: "เพิ่มสินค้า" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "เพิ่มสินค้า" })).toBeVisible();

  await page.getByLabel("ชื่อในลิงก์").fill(slug);
  await page.getByLabel("ชื่อสินค้า").fill(title);
  await page.getByLabel("หมวด").selectOption("mug");
  await page.getByLabel("ตัวละคร").selectOption("INFP");
  await page.getByLabel("ราคา (บาท)").fill("99");
  await page.getByLabel("สต็อก").fill("3");
  await page.getByLabel("รูปหลัก").setInputFiles("public/characters/faces/ENFP.png");
  await expect(page.getByTestId("image-preview-image_path")).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: "บันทึก" }).click();

  await expect(page).toHaveURL(`/admin/products/${slug}?saved=1`);
  await expect(page.getByRole("status").filter({ hasText: "บันทึกแล้ว" })).toBeVisible();
  const { data: created } = await adminClient()!
    .from("shop_products")
    .select("price_satang,stock_qty,character_type,image_path,active")
    .eq("slug", slug)
    .single();
  expect(created).toMatchObject({
    price_satang: 9900,
    stock_qty: 3,
    character_type: "INFP",
    active: true,
  });
  expect(created?.image_path).toMatch(new RegExp(`^${slug}/`));

  await page.getByLabel("สต็อก").fill("7");
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect
    .poll(async () => {
      const { data } = await adminClient()!
        .from("shop_products")
        .select("stock_qty")
        .eq("slug", slug)
        .single();
      return data?.stock_qty;
    })
    .toBe(7);
  await expect(page.getByRole("button", { name: "บันทึก" })).toBeEnabled();
  await expect(page.getByRole("status").filter({ hasText: "บันทึกแล้ว" })).toBeVisible();

  // A new main picture replaces the old file in Storage instead of leaving it behind.
  const first = created!.image_path!;
  await page.getByLabel("รูปหลัก").setInputFiles("public/characters/faces/INFP.png");
  await expect
    .poll(async () => (await page.locator('input[name="image_path"]').inputValue()) !== first)
    .toBe(true);
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect
    .poll(async () => {
      const db = adminClient()!;
      const { data: files } = await db.storage.from("shop-product-images").list(slug);
      const { data: row } = await db
        .from("shop_products")
        .select("image_path")
        .eq("slug", slug)
        .single();
      const paths = (files ?? []).map((f) => `${slug}/${f.name}`);
      return paths.length === 1 && paths[0] === row?.image_path && row?.image_path !== first;
    })
    .toBe(true);

  await page.goto("/admin/products?q=" + slug);
  await expect(page.getByRole("link", { name: title })).toBeVisible();

  await page.goto(`/shop/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
});

test("a price the shop cannot take shows an error and saves nothing", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/products/new");
  const bad = `${slug}-bad`;
  await page.getByLabel("ชื่อในลิงก์").fill(bad);
  await page.getByLabel("ชื่อสินค้า").fill("Too cheap");
  await page.getByLabel("หมวด").selectOption("mug");
  await page.getByLabel("ราคา (บาท)").fill("5");
  await page.getByLabel("สต็อก").fill("1");
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect(
    page.getByText("ราคาต้องอยู่ระหว่าง 10 ถึง 100,000 บาท").filter({ visible: true }),
  ).toBeVisible();
  const { count } = await adminClient()!
    .from("shop_products")
    .select("slug", { count: "exact", head: true })
    .eq("slug", bad);
  expect(count).toBe(0);
});

test("an admin changes stock straight from the product list", async ({ page, context }) => {
  const quick = `${slug}-q`;
  await adminClient()!
    .from("shop_products")
    .insert({
      slug: quick,
      title: `Quick ${quick}`,
      kind: "mug",
      price_satang: 5000,
      stock_qty: 2,
    });
  try {
    await signInBrowser(context, users.admin!);
    await page.goto(`/admin/products?q=${quick}`);
    const stock = page.getByRole("spinbutton", { name: `สต็อกของ Quick ${quick}` });
    await expect(stock).toHaveValue("2");
    await stock.fill("12");
    await page.getByRole("button", { name: `บันทึกสต็อกของ Quick ${quick}` }).click();
    await expect
      .poll(async () => {
        const { data } = await adminClient()!
          .from("shop_products")
          .select("stock_qty")
          .eq("slug", quick)
          .single();
        return data?.stock_qty;
      })
      .toBe(12);
    await stock.fill("-1");
    await page.getByRole("button", { name: `บันทึกสต็อกของ Quick ${quick}` }).click();
    await expect(page.getByText("สต็อกต้องเป็นจำนวนเต็มตั้งแต่ 0")).toBeVisible();
  } finally {
    await adminClient()!.from("shop_products").delete().eq("slug", quick);
  }
});

test("leaving a product form with unsaved changes asks first", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/products/kumo-eye-mask");
  const back = page.getByRole("link", { name: "สินค้าทั้งหมด" });

  await page.getByLabel("ชื่อสินค้า").fill("ยังไม่ได้บันทึก");
  let asked = "";
  page.once("dialog", (dialog) => {
    asked = dialog.message();
    void dialog.dismiss();
  });
  await back.click();
  await expect.poll(() => asked).toContain("ยังไม่ได้บันทึก");
  await expect(page).toHaveURL(/\/admin\/products\/kumo-eye-mask$/);
  await expect(page.getByLabel("ชื่อสินค้า")).toHaveValue("ยังไม่ได้บันทึก");

  page.once("dialog", (dialog) => void dialog.accept());
  await back.click();
  await expect(page).toHaveURL(/\/admin\/products$/);
});

test("a form with nothing changed leaves without asking", async ({ page, context }) => {
  await signInBrowser(context, users.admin!);
  await page.goto("/admin/products/kumo-eye-mask");
  page.on("dialog", (dialog) => {
    throw new Error(`unexpected dialog: ${dialog.message()}`);
  });
  await page.getByRole("link", { name: "สินค้าทั้งหมด" }).click();
  await expect(page).toHaveURL(/\/admin\/products$/);
});

test("an admin deletes a product from its page after confirming", async ({ page, context }) => {
  const gone = `${slug}-del`;
  await adminClient()!
    .from("shop_products")
    .insert({ slug: gone, title: `Delete ${gone}`, kind: "mug", price_satang: 5000 });
  try {
    await signInBrowser(context, users.admin!);
    await page.goto(`/admin/products/${gone}`);
    await page.getByRole("button", { name: "ลบสินค้า" }).click();
    const confirm = page.getByRole("group", { name: "ยืนยันการลบสินค้า" });
    await expect(confirm).toContainText("ปิดการขาย");
    await confirm.getByRole("button", { name: "ยืนยันลบ" }).click();
    await expect(page).toHaveURL(/\/admin\/products\?deleted=1$/);
    await expect(page.getByText("ลบสินค้าแล้ว")).toBeVisible();
    const { count } = await adminClient()!
      .from("shop_products")
      .select("slug", { count: "exact", head: true })
      .eq("slug", gone);
    expect(count).toBe(0);
  } finally {
    await adminClient()!.from("shop_products").delete().eq("slug", gone);
  }
});
