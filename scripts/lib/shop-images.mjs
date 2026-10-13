// Rules for the extra pictures of a product (the bucket allows 5 MiB of jpeg, png, webp or gif).
export const MAX_BYTES = 5242880;
const TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};
export const ALLOWED_EXTENSIONS = Object.keys(TYPES);

const extensionOf = (filename) => {
  const dot = filename.lastIndexOf(".");
  return dot < 0 ? "" : filename.slice(dot + 1).toLowerCase();
};

/** The content type for a file name, or null for a type the bucket does not accept. */
export function contentTypeFor(filename) {
  return TYPES[extensionOf(filename)] ?? null;
}

/** Where the picture goes in the bucket: <slug>/extra-<position>-<time>.<extension>. */
export function extraImagePath(slug, position, filename, now = Date.now()) {
  return `${slug}/extra-${position}-${now}.${extensionOf(filename)}`;
}

/** An English message saying what is wrong, or null when the picture can be added. */
export function checkExtraImage({ slug, position, filename, bytes }) {
  if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug)) return `"${slug}" is not a product slug`;
  if (!Number.isInteger(position) || position < 1 || position > 5) {
    return "position must be a whole number from 1 to 5";
  }
  if (!contentTypeFor(filename)) {
    return `file type not allowed (use ${ALLOWED_EXTENSIONS.join(", ")})`;
  }
  if (!(bytes > 0)) return "the file is empty";
  if (bytes > MAX_BYTES) return "the file is bigger than 5 MiB";
  return null;
}
