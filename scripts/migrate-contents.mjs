// One-off: copy the 8 real posts and their cover pictures from the old project.
//   node scripts/migrate-contents.mjs            (dry run: prints what it would do)
//   node scripts/migrate-contents.mjs --apply    (uploads pictures, upserts rows)
// Needs .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// OLD_SUPABASE_URL, OLD_SUPABASE_PUBLISHABLE_KEY. Nothing secret is printed.
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import { coverPath, mapRow, shouldMigrate } from "./lib/migrate-contents.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apply = process.argv.includes("--apply");

const need = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
};

const oldBase = need("OLD_SUPABASE_URL");
const oldKey = need("OLD_SUPABASE_PUBLISHABLE_KEY");
// A dry run writes nothing, so it can run before the service role key is in place.
const targetKey = apply
  ? need("SUPABASE_SERVICE_ROLE_KEY")
  : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const target = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), targetKey, {
  auth: { persistSession: false },
});

const res = await fetch(`${oldBase}/rest/v1/contents?select=*&order=id`, {
  headers: { apikey: oldKey, Authorization: `Bearer ${oldKey}` },
});
if (!res.ok) throw new Error(`Cannot read the old contents: ${res.status}`);
const rows = (await res.json()).filter(shouldMigrate);
console.log(`${rows.length} posts to migrate`);

const mapped = [];
for (const row of rows) {
  const path = coverPath(row.cover_image_url);
  let newUrl = null;
  if (path) {
    if (apply) {
      const image = await fetch(row.cover_image_url);
      if (!image.ok) throw new Error(`Cannot download ${path}: ${image.status}`);
      const type = image.headers.get("content-type") ?? "image/jpeg";
      const { error } = await target.storage
        .from("content-images")
        .upload(path, await image.arrayBuffer(), { contentType: type, upsert: true });
      if (error) throw new Error(`Cannot upload ${path}: ${error.message}`);
    }
    newUrl = target.storage.from("content-images").getPublicUrl(path).data.publicUrl;
  }
  mapped.push(mapRow(row, newUrl));
  console.log(
    `${apply ? "copied" : "would copy"} #${row.id} ${row.category} ${path ?? "(no cover)"}`,
  );
}

if (apply) {
  const { error } = await target.from("contents").upsert(mapped, { onConflict: "id" });
  if (error) throw new Error(`Cannot write the posts: ${error.message}`);
  console.log(`done: ${mapped.length} posts`);
}
