const BUCKET_MARKER = "/storage/v1/object/public/content-images/";

const TEST_MARK = "ทดสอบ";

/**
 * Real posts only. The old project also holds test posts: the "testing"
 * category, "[ทดสอบ]" titles and "(ทดสอบ)" quote authors.
 */
export function shouldMigrate(row) {
  return (
    (row.category === "situation" || row.category === "quote") &&
    !String(row.situation_title ?? "").includes(TEST_MARK) &&
    !String(row.quote_author ?? "").includes(TEST_MARK)
  );
}

/** "posts/name.jpg" from an old public URL, or null when it is not a bucket file. */
export function coverPath(url) {
  if (!url) return null;
  const at = url.indexOf(BUCKET_MARKER);
  return at === -1 ? null : url.slice(at + BUCKET_MARKER.length);
}

const orNull = (text) => (text && text.trim() ? text : null);

/** The new table's row for an old one (the old title column was situation_title). */
export function mapRow(row, newCoverUrl) {
  return {
    id: row.id,
    category: row.category,
    character_type: row.character_type,
    situation_no: row.situation_no ?? null,
    title: row.situation_title,
    body_1: orNull(row.body_1),
    body_2: orNull(row.body_2),
    quote_author: orNull(row.quote_author),
    cover_image_url: newCoverUrl,
  };
}
