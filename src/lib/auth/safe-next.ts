/**
 * A same-site path for "go back to where you were", or the fallback. Anything
 * that could leave the site (other origins, protocol-relative, backslashes)
 * is refused, so the sign-in links cannot be turned into an open redirect.
 */
export function safeNext(raw: string | null | undefined, fallback = "/") {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return fallback;
  return raw;
}
