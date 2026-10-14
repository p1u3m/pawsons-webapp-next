// Adds situation posts from the carousel pictures in C:\Users\Pluem\Desktop\content.
//   node scripts/seed-carousel-posts.mjs            (dry run)
//   node scripts/seed-carousel-posts.mjs --apply    (uploads pictures, inserts rows not there yet)
// A post is "there" when a row with the same character type, situation number and language exists.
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
const ROOT = "C:\\Users\\Pluem\\Desktop\\content";
const db = createClient(
  need("NEXT_PUBLIC_SUPABASE_URL"),
  apply ? need("SUPABASE_SERVICE_ROLE_KEY") : need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  { auth: { persistSession: false } },
);

// [file number, type, situation, language, title, body_1, body_2]
const POSTS = [
  [
    8,
    "ENFP",
    9,
    "th",
    "เมื่อ ENFP นิ้วลั่นใส่โพสแฟนเก่า",
    "โทรไปสารภาพบาปกับเพื่อนสนิทสามคน แต่ละคนตอบไม่เหมือนกัน สุดท้ายปล่อยเบลอ",
    "crowdsource solution จากทุกคนที่รู้จัก ซึ่งทำให้เรื่องกระจายไปในวงกว้างกว่าที่ควรจะเป็นนะ...",
  ],
  [
    8,
    "ENFP",
    16,
    "th",
    "สิ่งที่ทำให้ ENFP หมดแรง",
    "การต้องอยู่กับความไม่แน่นอนที่ยืดเยื้อ โดยไม่รู้ว่าจะจบเมื่อไหร่",
    "ENFP มีพลังงานสูงมาก แต่ต้องการทิศทางเพื่อใช้มัน ความไม่แน่นอนแค่คือการเผาพลังงานโดยเปล่าประโยชน์",
  ],
  [
    8,
    "ENFP",
    11,
    "en",
    "ENFP with people they dislike",
    "Keeping the vibe positive while screaming inside",
    "ENFP is driven by relationships, so toxic people can really kill their focus",
  ],
  [
    7,
    "ENFJ",
    6,
    "en",
    "How ENFJ handles line-cutters",
    "Smile at others in line, then politely tell the line-cutter off.",
    "\"It's okay, I'll handle it.\" Boost group morale first, then deal with the problem.",
  ],
  [
    9,
    "ISTJ",
    12,
    "th",
    "เมื่อ ISTJ feedbacks",
    "บอกตรงๆ ตามที่เห็น พูดแบบชัดเจน ไม่เพิ่ม ไม่ลด",
    "ไม่ได้ใจดี และไม่ได้ใจร้าย honest กับ kind ต่างกันตรงไหนหรอ",
  ],
  [
    9,
    "ISTJ",
    3,
    "th",
    "เมื่อ ISTJ ลืมของไว้ที่บ้าน",
    "กลับไปเอา ไม่มีคำถาม ทำ checklist เพิ่ม",
    "ไม่ได้แค่แก้ปัญหา แต่ update ระบบ เพื่อไม่ให้เกิดซ้ำ",
  ],
  [
    9,
    "ISTJ",
    16,
    "en",
    "What drains ISTJ",
    "Sudden plan changes.",
    "ISTJs spend energy preparing. A mid way change feels like deleting all their work.",
  ],
  [
    10,
    "ISFJ",
    15,
    "th",
    "สิ่งที่ทำให้ ISFJ ดีขึ้น",
    "จัดห้องหรือจัดของเล็กๆ น้อยๆ แบบไม่รีบร้อนอะไร",
    'เพราะความรู้สึกว่า "ทุกอย่างมีที่ของมัน" ทำให้รู้สึกว่าชีวิตก็ยังจัดการได้เหมือนกัน',
  ],
  [
    10,
    "ISFJ",
    6,
    "th",
    "เมื่อ ISFJ โดนแซงคิว",
    "ไม่พูด กลืนความโกรธลงไป แล้วบ่นให้เพื่อนฟังทีหลัง",
    "เกลียดการเผชิญหน้า ยอมทวงถามความยุติธรรมในพื้นที่ส่วนตัวทีหลังได้ ไม่ต้อง public",
  ],
  [
    10,
    "ISFJ",
    5,
    "en",
    "An ISFJ on a big cleaning day",
    'Keeps everything "just in case someone needs it."',
    "The room is packed with stuff they don't even want, but maybe someone else will need it someday!",
  ],
  [
    11,
    "ESTJ",
    2,
    "th",
    "เมื่อ ESTJ ได้รับคำชม",
    'รับคำชมได้สบาย "ก็แค่ทำตามขั้นตอนน่ะ!"',
    "ให้เครดิตระบบมากกว่าตัวบุคคล ภูมิใจในกระบวนการมากกว่าในตัวเอง",
  ],
  [
    11,
    "ESTJ",
    9,
    "th",
    "เมื่อ ESTJ นิ้วลั่นใส่โพสแฟนเก่า",
    "กด unlike แล้วตัดสินใจว่าถ้าถูกถาม จะตอบว่าโทรศัพท์ค้าง จบ",
    "จัดการกับ crisis ได้เร็วที่สุด พร้อม policy ป้องกันเหตุเกิดซ้ำ",
  ],
  [
    11,
    "ESTJ",
    10,
    "en",
    "How ESTJ picks a cafe seat",
    "Plug, light, ready to work. No adjustments needed.",
    "The best table is the most functional one.",
  ],
  [
    12,
    "ESFJ",
    5,
    "th",
    "เมื่อ ESFJ ทำความสะอาดใหญ่",
    "ถามทุกคนในบ้านก่อนว่าจะเอาของแต่ละชิ้นไหม ใช้เวลานานมาก แต่ไม่มีใครเสียใจทีหลัง",
    "ใช้เวลาไปสามเท่า แต่ได้ผลลัพธ์ที่ทุกคนแฮปปี้",
  ],
  [
    12,
    "ESFJ",
    12,
    "th",
    "เมื่อ ESFJ feedbacks",
    'ใช้เวลานานมากหาวิธีบอกที่ทำให้เพื่อนไม่เสียใจ แล้วก็ยังพูดว่า "แต่โดยรวมโอเคเลยนะ!" ตอนท้ายอยู่ดี',
    "เพราะ ESFJ ให้ความสำคัญกับการรักษาความสัมพันธ์ มากกว่าการบอกความจริงแบบ raw",
  ],
  [
    12,
    "ESFJ",
    15,
    "en",
    "What helps ESFJ thrive",
    "Checking if loved ones are okay with a short text or a quick call.",
    "Knowing important people are okay makes me feel better without mentioning myself.",
  ],
  [
    13,
    "ISTP",
    8,
    "th",
    "เช้าวันจันทร์ของ ISTP",
    "มีเส้นแบ่งที่ชัดเจนในหัว วันไหนไม่คุ้มก็ลาออกเลย",
    "ไม่บ่นสักคำ ดูเหมือนไม่แคร์ แต่มี exit criteria ที่ชัดเจนมาก",
  ],
  [
    13,
    "ISTP",
    15,
    "th",
    "สิ่งที่ทำให้ ISTP ดีขึ้น",
    "ขับรถออกไปคนเดียว โดยไม่มีจุดหมาย",
    "ไม่ต้องคิดอะไร แค่มือจับพวงมาลัยและถนนข้างหน้า",
  ],
  [
    13,
    "ISTP",
    4,
    "en",
    "When ISTP learns of cheating",
    "Keep it short and direct.",
    "Give the facts, then step back. Respect their choice, it's their life, not the ISTP's.",
  ],
  [
    14,
    "ISFP",
    11,
    "th",
    "ISFP ทำงานกลุ่มกับคนที่ไม่ชอบ",
    "ทำส่วนของตัวเองให้ดีที่สุด แต่เวลาต้องคุยก็จะเงียบลงอย่างเห็นได้ชัด",
    "ไม่ชอบเผชิญหน้า ไม่ชอบอธิบาย แต่ก็ไม่ซ่อนความรู้สึก สื่อสารด้วยความเงียบ แต่อีกฝ่ายจะสังเกตไหมก็ไม่รู้เหมือนกัน",
  ],
  [
    14,
    "ISFP",
    2,
    "th",
    "เมื่อ ISFP ได้รับคำชม",
    "ยิ้มขอบคุณเบาๆ แล้วหวังว่าทุกคนจะเปลี่ยนเรื่อง",
    "ไม่ชอบที่ตัวเองอยู่ใน spotlight อยากให้คนเห็นงาน มากกว่าเห็นตัวเอง",
  ],
  [
    14,
    "ISFP",
    9,
    "en",
    "ISFP accidentally likes ex's post",
    "Phone thrown across the room. Needs 10 minutes to process humiliation.",
    "Zero audience, yet maximum internal shame. Pure ISFP trait.",
  ],
  [
    15,
    "ESTP",
    14,
    "th",
    "ESTP รีเซ็ตตัวเองหลังวันแย่ ๆ",
    "ชวนเพื่อนออกไปทำอะไรที่ไม่เคยทำ ไม่มีแผนด้วยซ้ำ ขอแค่ให้มีอะไรเกิดขึ้น",
    "เพราะ ESTP รู้ตัวดีว่าการอยู่นิ่งๆ ทำให้เขาแย่ลง และการเคลื่อนไหวคือยาดี เลยอยากออกไปทำเดี๋ยวนี้",
  ],
  [
    15,
    "ESTP",
    5,
    "th",
    "เมื่อ ESTP ทำความสะอาดใหญ่",
    "ทิ้งหมดอย่างเร็ว แต่วันต่อมาต้องซื้อของบางชิ้นใหม่ (จำเป็นนี่หว่า)",
    "แต่เสียตังค์ซื้อใหม่ ก็ยังดีกว่าต้องมานั่งเปลืองพลังงานตัดสินใจทีละชิ้น",
  ],
  [
    15,
    "ESTP",
    14,
    "en",
    "How ESTP resets after a bad day",
    "Spontaneous new plans bring friends together for sudden action.",
    "ESTPs know staying still makes it worse. Movement is the cure.",
  ],
  [
    16,
    "ESFP",
    1,
    "th",
    "เมื่อ ESFP เจอคนโกหกต่อหน้า",
    "หน้าออก 100% ทั้งๆ ที่ยังไม่พูดอะไรสักคำ",
    "โกหกไม่เก่ง และก็ปิดบัง reaction ไม่เก่งเหมือนกัน",
  ],
  [
    16,
    "ESFP",
    8,
    "th",
    "เช้าวันจันทร์ของ ESFP",
    'โพสต์ story "วันจันทร์" พร้อมรูปกาแฟ',
    "ได้ reply เยอะมากจากคนที่รู้สึกเหมือนกันจะรู้สึกดีขึ้น ต้องการ community แม้ในเรื่องที่เป็นปัญหา",
  ],
  [
    16,
    "ESFP",
    3,
    "en",
    "ESFP leaves something at home",
    "Didn't even realize they forgot it.",
    "If went back, they might forget to return to work.",
  ],
];

const fileFor = ([n, type, sit, lang]) => {
  const code = `CS${String(n).padStart(2, "0")}_${type}_sit${String(sit).padStart(2, "0")}_${lang.toUpperCase()}.jpg`;
  return join(ROOT, lang === "th" ? "carousel th" : "carousel eng", code);
};

const { data: have, error } = await db
  .from("contents")
  .select("character_type,situation_no,language")
  .eq("category", "situation");
if (error) throw new Error(`Cannot read posts: ${error.message}`);
const taken = new Set(have.map((r) => `${r.character_type}-${r.situation_no}-${r.language}`));

const rows = [];
for (const p of POSTS) {
  const [, type, sit, lang, title, body_1, body_2] = p;
  if (taken.has(`${type}-${sit}-${lang}`)) {
    console.log(`skip ${type} #${sit} ${lang}: already there`);
    continue;
  }
  const path = `posts/carousel-${type.toLowerCase()}-${String(sit).padStart(2, "0")}-${lang}.jpg`;
  const file = fileFor(p);
  if (!existsSync(file)) throw new Error(`Missing picture ${file}`);
  if (apply) {
    const { error: upError } = await db.storage
      .from("content-images")
      .upload(path, readFileSync(file), { contentType: "image/jpeg", upsert: true });
    if (upError) throw new Error(`Cannot upload ${path}: ${upError.message}`);
  }
  rows.push({
    category: "situation",
    character_type: type,
    situation_no: sit,
    title,
    body_1,
    body_2,
    quote_author: null,
    cover_image_url: db.storage.from("content-images").getPublicUrl(path).data.publicUrl,
    language: lang,
  });
  console.log(`${apply ? "uploaded" : "would upload"} ${path}`);
}
if (apply && rows.length) {
  const { error: insError } = await db.from("contents").insert(rows);
  if (insError) throw new Error(`Cannot write posts: ${insError.message}`);
}
console.log(`${apply ? "added" : "would add"} ${rows.length} posts`);
