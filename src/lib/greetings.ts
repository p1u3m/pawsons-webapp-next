/**
 * What each character says in its room, by the visitor's time of day: morning (05:00 to 10:59),
 * day (11:00 to 18:59) and night. Short, warm, in the character's own way of caring.
 */

import type { Lang } from "./i18n/lang";

type Line = { th: string; en: string };
type Lines = { morning: Line; day: Line; night: Line };

export const GREETINGS: Record<string, Lines> = {
  INTJ: {
    morning: {
      th: "เช้านี้ไม่ต้องวางแผนทั้งวันก็ได้ เริ่มจากเรื่องเดียวพอ",
      en: "No need to plan the whole day this morning. One thing is enough to start.",
    },
    day: { th: "พักสายตาสักนิด แล้วค่อยคิดต่อ", en: "Rest your eyes a moment, then think again." },
    night: {
      th: "แผนพรุ่งนี้รอได้ คืนนี้พักก่อนนะ",
      en: "Tomorrow's plan can wait. Rest tonight.",
    },
  },
  INTP: {
    morning: {
      th: "เช้านี้มีเรื่องไหนน่าสงสัยบ้าง",
      en: "What are you curious about this morning?",
    },
    day: {
      th: "คิดวนอยู่หรือเปล่า ลองพักหัวสักแป๊บ",
      en: "Going round in circles? Give your head a little break.",
    },
    night: {
      th: "คำถามที่ค้างไว้ พรุ่งนี้ค่อยหาคำตอบก็ได้",
      en: "The open questions can find their answers tomorrow.",
    },
  },
  ENTJ: {
    morning: {
      th: "วันนี้ทำแค่สิ่งที่สำคัญที่สุดก่อนก็พอ",
      en: "Today, just do the most important thing first.",
    },
    day: { th: "เก่งแล้ว พักเติมแรงหน่อย", en: "Well done. Take a break and recharge." },
    night: {
      th: "วันนี้ทำมาเยอะแล้ว ปล่อยมือได้แล้วนะ",
      en: "You did a lot today. You can let go now.",
    },
  },
  ENTP: {
    morning: {
      th: "อรุณสวัสดิ์ วันนี้ลองอะไรใหม่ ๆ กันไหม",
      en: "Good morning! Shall we try something new today?",
    },
    day: { th: "เบื่อ ๆ ก็แวะมาเล่นกันได้นะ", en: "Bored? Come and play." },
    night: {
      th: "ไอเดียเยอะไปหมด จดไว้แล้วไปนอนนะ",
      en: "So many ideas! Write them down and go to sleep.",
    },
  },
  INFJ: {
    morning: {
      th: "อรุณสวัสดิ์ วันนี้ใจเป็นยังไงบ้าง",
      en: "Good morning. How is your heart today?",
    },
    day: { th: "ถ้าเหนื่อย เล่าให้ฟังได้นะ", en: "If you're tired, you can tell me about it." },
    night: {
      th: "วันนี้ผ่านมาได้แล้ว ใจดีกับตัวเองหน่อยนะ",
      en: "You made it through today. Be kind to yourself.",
    },
  },
  INFP: {
    morning: { th: "เช้านี้ค่อย ๆ ตื่นก็ได้นะ", en: "It's fine to wake up slowly this morning." },
    day: {
      th: "แวะพักใต้ต้นไม้ด้วยกันก่อนไหม",
      en: "Shall we rest under a tree together for a bit?",
    },
    night: {
      th: "ฝันดีนะ พรุ่งนี้ยังมีที่ว่างให้เราเสมอ",
      en: "Sweet dreams. Tomorrow always has room for us.",
    },
  },
  ENFJ: {
    morning: { th: "เช้านี้อย่าลืมกินข้าวก่อนนะ", en: "Don't forget breakfast this morning." },
    day: {
      th: "ดูแลคนอื่นมาทั้งวัน ดูแลตัวเองบ้างนะ",
      en: "You've cared for others all day. Care for yourself too.",
    },
    night: { th: "วันนี้คุณทำดีมากแล้ว นอนพักเถอะ", en: "You did really well today. Go and rest." },
  },
  ENFP: {
    morning: {
      th: "อรุณสวัสดิ์! วันนี้ต้องมีเรื่องดี ๆ แน่",
      en: "Good morning! Something good is sure to happen today.",
    },
    day: { th: "มาเติมพลังกันหน่อย สู้ ๆ นะ", en: "Let's recharge a little. You've got this!" },
    night: {
      th: "เก็บเรื่องสนุกวันนี้ไว้เล่าพรุ่งนี้นะ ฝันดี",
      en: "Save today's fun stories for tomorrow. Sweet dreams.",
    },
  },
  ISTJ: {
    morning: { th: "อรุณสวัสดิ์ ค่อย ๆ ทำไปทีละอย่าง", en: "Good morning. One thing at a time." },
    day: {
      th: "มาได้ครึ่งทางแล้ว พักดื่มน้ำก่อน",
      en: "You're halfway there. Have some water first.",
    },
    night: {
      th: "เรื่องวันนี้วางไว้ตรงนี้ พรุ่งนี้ค่อยว่ากัน",
      en: "Leave today's matters here. Tomorrow is another day.",
    },
  },
  ISFJ: {
    morning: { th: "เช้านี้อย่าลืมดื่มน้ำนะ", en: "Remember to drink some water this morning." },
    day: {
      th: "เหนื่อยไหมวันนี้ มานั่งพักตรงนี้ก่อน",
      en: "Tired today? Come and sit here for a while.",
    },
    night: { th: "ห่มผ้าให้อุ่นนะ ฝันดี", en: "Stay warm under the blanket. Sweet dreams." },
  },
  ESTJ: {
    morning: {
      th: "อรุณสวัสดิ์ วันนี้เรามีเวลาพอเสมอ",
      en: "Good morning. We always have enough time.",
    },
    day: {
      th: "งานรอได้ห้านาที ยืดเส้นยืดสายก่อน",
      en: "Work can wait five minutes. Stretch first.",
    },
    night: {
      th: "วันนี้ปิดงานได้แล้ว ถึงเวลาพัก",
      en: "You can close today's work now. Time to rest.",
    },
  },
  ESFJ: {
    morning: { th: "อรุณสวัสดิ์ ดีใจที่ได้เจอกันอีก", en: "Good morning. Happy to see you again." },
    day: { th: "กินข้าวหรือยัง อย่าข้ามมื้อนะ", en: "Have you eaten? Don't skip a meal." },
    night: {
      th: "ขอบคุณที่แวะมาวันนี้ ฝันดีนะ",
      en: "Thanks for dropping by today. Sweet dreams.",
    },
  },
  ISTP: {
    morning: { th: "เช้าแล้ว ไม่ต้องรีบ", en: "It's morning. No need to rush." },
    day: { th: "เหนื่อยก็พัก ง่าย ๆ แค่นั้น", en: "Tired? Rest. It's that simple." },
    night: { th: "ปิดจอแล้วไปนอนเถอะ", en: "Turn off the screen and go to bed." },
  },
  ISFP: {
    morning: {
      th: "เช้านี้ท้องฟ้าสวยไหม ลองมองดูสักนิด",
      en: "Is the sky pretty this morning? Take a look.",
    },
    day: {
      th: "หยุดฟังเสียงรอบตัวสักแป๊บนะ",
      en: "Stop and listen to the sounds around you for a moment.",
    },
    night: { th: "คืนนี้ปล่อยใจให้เบา ๆ นะ", en: "Let your heart feel light tonight." },
  },
  ESTP: {
    morning: { th: "ตื่นแล้ว! ไปลุยกันเลย", en: "I'm up! Let's go!" },
    day: { th: "พักแป๊บนึง เดี๋ยวค่อยไปต่อ", en: "A quick break, then we carry on." },
    night: { th: "สนุกพอแล้ว ไปชาร์จแบตกันเถอะ", en: "That's enough fun. Let's recharge." },
  },
  ESFP: {
    morning: { th: "อรุณสวัสดิ์! วันนี้ยิ้มเยอะ ๆ นะ", en: "Good morning! Smile a lot today." },
    day: { th: "แวะมาพอดีเลย ดีใจจัง", en: "You came at just the right time. I'm so glad!" },
    night: {
      th: "ฝันดีนะ พรุ่งนี้มาเล่นกันอีก",
      en: "Sweet dreams. Come and play again tomorrow.",
    },
  },
};

/** The line for this character at this hour (0 to 23, the visitor's own clock). */
export function greetingFor(type: string, hour: number, lang: Lang): string {
  const lines = GREETINGS[type];
  if (!lines) return lang === "en" ? "Glad you dropped by." : "ดีใจที่แวะมานะ";
  const line =
    hour >= 5 && hour < 11 ? lines.morning : hour >= 11 && hour < 19 ? lines.day : lines.night;
  return line[lang];
}
