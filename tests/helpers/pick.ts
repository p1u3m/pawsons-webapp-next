import { expect, type Page } from "@playwright/test";

/** The kit's choice pill ("เรียง: แนะนำ"), found by its title ("เรียงตาม", "ตัวละคร"). */
export function pill(page: Page, title: string) {
  return page.getByRole("button", { name: new RegExp(`^${title}:`) });
}

/**
 * Picks one choice with the kit's pill: it opens a menu on a wide screen and a sheet on a phone,
 * so this clicks whichever row shows, then waits until the pill names the new choice.
 */
export async function pick(page: Page, title: string, label: string) {
  await pill(page, title).click();
  const row = page
    .getByRole("menuitemradio", { name: label, exact: true })
    .or(page.getByRole("radio", { name: label, exact: true }));
  await row.click();
  await expect(pill(page, title)).toHaveAccessibleName(`${title}: ${label}`);
}
