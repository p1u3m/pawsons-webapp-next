/**
 * "Today" in Thailand as a whole day number, so everyone in the country sees the same daily quote
 * and stories, and they change at midnight Bangkok time.
 */
export function bangkokDay(now: Date = new Date()): number {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .split("-")
    .map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** `count` items for this day, walking through the list a step a day and wrapping around. */
export function pickForDay<T>(items: readonly T[], day: number, count = 1): T[] {
  if (items.length === 0) return [];
  const n = Math.min(count, items.length);
  const start = (((day * n) % items.length) + items.length) % items.length;
  return Array.from({ length: n }, (_, i) => items[(start + i) % items.length]);
}
