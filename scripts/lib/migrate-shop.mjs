/** Only products that are on sale and meet the 10 baht minimum come across. */
export function shouldMigrateProduct(row) {
  return row.active === true && Number.isInteger(row.price_satang) && row.price_satang >= 1000;
}

/** The new table's row for an old one. Old products are all samples, so they keep is_test. */
export function mapProduct(row) {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    kind: row.kind,
    character_type: row.character_type ?? null,
    price_satang: row.price_satang,
    stock_qty: row.stock_qty,
    active: row.active,
    is_test: row.is_test !== false,
    sort_order: row.sort_order ?? 100,
    image_path: row.image_path ?? null,
  };
}

/** Public address of a picture in the old project's bucket. */
export function oldImageUrl(base, path) {
  return `${base}/storage/v1/object/public/shop-images/${path}`;
}
