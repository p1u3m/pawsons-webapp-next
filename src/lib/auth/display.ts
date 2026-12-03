type UserLike = { email?: string | null; user_metadata?: Record<string, unknown> | null };

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);

/** The name to greet someone by: their Google name, else the start of their email, else "เพื่อน" ("friend"). */
export function displayName(user: UserLike, lang: "th" | "en" = "th") {
  const meta = user.user_metadata ?? {};
  return (
    text(meta.full_name) ??
    text(meta.name) ??
    text(user.email?.split("@")[0]) ??
    (lang === "en" ? "friend" : "เพื่อน")
  );
}

/** The picture Google shared, only when it is a normal web address. */
export function avatarUrl(user: UserLike) {
  const url = text(user.user_metadata?.avatar_url);
  return url && /^https:\/\//.test(url) ? url : null;
}
