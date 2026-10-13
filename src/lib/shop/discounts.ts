export type ParsedCode = { kind: "none" } | { kind: "ok"; code: string } | { kind: "bad" };

/** What the shopper typed in the code box: nothing, a well-formed code (upper-cased), or a typo. */
export function parseCode(raw: unknown): ParsedCode {
  if (raw === undefined || raw === null) return { kind: "none" };
  if (typeof raw !== "string") return { kind: "bad" };
  const code = raw.trim().toUpperCase();
  if (code === "") return { kind: "none" };
  return /^[A-Z0-9_-]{3,32}$/.test(code) ? { kind: "ok", code } : { kind: "bad" };
}
