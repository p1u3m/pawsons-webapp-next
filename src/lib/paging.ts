/** How many items a long list shows at first, and how many each "ดูเพิ่ม" adds. */
export const PAGE_SIZE = 12;

/** How many of `total` items show when `pages` pages are open. A bad page count means the first page. */
export function visibleCount(total: number, pages: number): number {
  const open = Number.isInteger(pages) && pages >= 1 ? pages : 1;
  return Math.min(Math.max(total, 0), open * PAGE_SIZE);
}
