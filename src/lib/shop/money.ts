/** "฿59" for whole baht, "฿177.30" when there are satang. Prices are integers in satang. */
export function formatBaht(satang: number): string {
  const baht = satang / 100;
  const digits = Number.isInteger(baht) ? 0 : 2;
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
    .format(baht)
    .replace(/ /g, "");
}
