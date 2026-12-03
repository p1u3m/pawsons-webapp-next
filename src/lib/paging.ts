/** How many items a long list shows at first, and how many each "ดูเพิ่ม" adds. */
export const PAGE_SIZE = 12;

/**
 * How many of `total` items show when `pages` pages are open. A bad page count means the first page.
 * `lead` items show on top of the pages, for a list whose first items are laid out differently
 * (the contents page: one large post and four rows before the boxes, so the boxes fill whole rows).
 */
export function visibleCount(total: number, pages: number, lead = 0): number {
  const open = Number.isInteger(pages) && pages >= 1 ? pages : 1;
  return Math.min(Math.max(total, 0), open * PAGE_SIZE + lead);
}
