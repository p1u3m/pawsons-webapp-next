// Adds quote posts from the pictures in C:\Users\Pluem\Desktop\quotes EN.
//   node scripts/seed-quote-posts.mjs            (dry run)
//   node scripts/seed-quote-posts.mjs --apply    (uploads pictures, inserts rows not there yet)
// A quote is "there" when a quote post for the same character type and language already exists.
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const apply = process.argv.includes("--apply");
const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const ROOT = "C:/Users/Pluem/Desktop/quotes EN";
const db = createClient(
  need("NEXT_PUBLIC_SUPABASE_URL"),
  apply ? need("SUPABASE_SERVICE_ROLE_KEY") : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  { auth: { persistSession: false } },
);

// [file, type, quote, author]
const QUOTES = [
  [
    "EN_01_ENFJ_quote.jpg",
    "ENFJ",
    "A candle loses nothing by lighting another candle.",
    "James Keller",
  ],
  [
    "EN_01_enfp_quote.jpg",
    "ENFP",
    "Life is either a daring adventure or nothing at all.",
    "Helen Keller",
  ],
  ["EN_01_INFJ_quote.jpg", "INFJ", "The quieter you become, the more you hear.", "Rumi"],
  [
    "EN_01_INFP_quote.jpg",
    "INFP",
    "Always flowers for those who want to see them.",
    "Henri Matisse",
  ],
  [
    "EN_02_ENTJ_quote.jpg",
    "ENTJ",
    "The price of greatness is responsibility.",
    "Christopher Hitchens",
  ],
  ["EN_02_INTP_quote.jpg", "INTP", "The more certain I am that I know nothing.", "Voltaire"],
  [
    "EN_03_ESFJ_quote.jpg",
    "ESFJ",
    "The quality of your life is your relationships.",
    "Tony Robbins",
  ],
  [
    "EN_03_ESTJ_quote.jpg",
    "ESTJ",
    "Sheep led by a lion defeat lions led by a sheep.",
    "Alexander the Great",
  ],
  ["EN_03_ISTJ_quote.jpg", "ISTJ", "Well done is better than well said.", "Benjamin Franklin"],
  ["EN_04_ESFP_quote.jpg", "ESFP", "If you do it right, once is enough.", "Mae West"],
  [
    "EN_04_ISFP_quote.jpg",
    "ISFP",
    "To be yourself is the greatest accomplishment.",
    "Ralph Waldo Emerson",
  ],
  ["EN_04_ISTP_quote.jpg", "ISTP", "Action is eloquence.", "William Shakespeare"],
];

const { data: have, error } = await db
  .from("contents")
  .select("character_type")
  .eq("category", "quote")
  .eq("language", "en");
if (error) throw new Error(`Cannot read posts: ${error.message}`);
const taken = new Set(have.map((r) => r.character_type));

const rows = [];
for (const [file, type, title, author] of QUOTES) {
  if (taken.has(type)) {
    console.log(`skip ${type}: already has a quote`);
    continue;
  }
  const path = `posts/quote-${type.toLowerCase()}.jpg`;
  const full = join(ROOT, file);
  if (!existsSync(full)) throw new Error(`Missing picture ${full}`);
  if (apply) {
    const { error: upError } = await db.storage
      .from("content-images")
      .upload(path, readFileSync(full), { contentType: "image/jpeg", upsert: true });
    if (upError) throw new Error(`Cannot upload ${path}: ${upError.message}`);
  }
  rows.push({
    category: "quote",
    character_type: type,
    situation_no: null,
    title,
    body_1: null,
    body_2: null,
    quote_author: author,
    cover_image_url: db.storage.from("content-images").getPublicUrl(path).data.publicUrl,
    language: "en",
  });
  console.log(`${apply ? "uploaded" : "would upload"} ${path}`);
}
if (apply && rows.length) {
  const { error: insError } = await db.from("contents").insert(rows);
  if (insError) throw new Error(`Cannot write posts: ${insError.message}`);
}
console.log(`${apply ? "added" : "would add"} ${rows.length} quotes`);
