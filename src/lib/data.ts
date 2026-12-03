import type { Lang } from "./i18n/lang";

export const houses = [
  {
    id: "lavender",
    name: "Lavender",
    thai: "บ้านของนักคิด",
    thaiEn: "The house of thinkers",
    groupTitle: "THE VISIONARIES",
    color: "#EEE9F5",
    ink: "#674277",
    badgeColor: "#74549E",
    sigil: "sigils/purple.svg",
    description: "พื้นที่ให้ความสงสัยได้เติบโต และทุกความคิดได้เป็นตัวเอง",
    descriptionEn: "A place where curiosity can grow and every thought can be itself.",
    motto: "A little wonder goes a long way.",
  },
  {
    id: "clover",
    name: "Clover",
    thai: "บ้านของหัวใจอ่อนโยน",
    thaiEn: "The house of gentle hearts",
    groupTitle: "THE VELVETEENS",
    color: "#EAF7E8",
    ink: "#173E2C",
    badgeColor: "#459273",
    sigil: "sigils/green.svg",
    description: "โอบกอดความรู้สึก ความฝัน และสิ่งเล็ก ๆ ที่มีความหมาย",
    descriptionEn: "Holding feelings, dreams and the small things that mean a lot.",
    motto: "Soft hearts make a lovely world.",
  },
  {
    id: "forget-me-not",
    name: "Forget-me-not",
    thai: "บ้านของความใส่ใจ",
    thaiEn: "The house of caring",
    groupTitle: "THE VIGILS",
    color: "#EEF6FF",
    ink: "#183B64",
    badgeColor: "#447EB9",
    sigil: "sigils/blue.svg",
    description: "ความอบอุ่นจากคนที่อยู่ข้าง ๆ และรายละเอียดที่ไม่เคยถูกลืม",
    descriptionEn: "The warmth of the people beside you, and details that are never forgotten.",
    motto: "It’s the little things that matter.",
  },
  {
    id: "dandelion",
    name: "Dandelion",
    thai: "บ้านของนักสำรวจ",
    thaiEn: "The house of explorers",
    groupTitle: "THE VOYAGEURS",
    color: "#FFF7D7",
    ink: "#493A0E",
    badgeColor: "#BD7A38",
    sigil: "sigils/yellow.svg",
    description: "เปิดประตูให้วันธรรมดาได้พาเราไปพบเรื่องใหม่ ๆ",
    descriptionEn: "Opening the door so an ordinary day can lead us somewhere new.",
    motto: "Let the day surprise you.",
  },
] as const;

export type House = (typeof houses)[number];

/** The small flat sigil (SVG): for icons, circles and the share card. */
export const houseSigilSrc = (house: House) => `/houses/${house.sigil}`;

/** The full coloured emblem (webp, 700 x 1000): for the large pictures on house and character pages. */
export const houseEmblemSrc = (house: House) => `/houses/emblems/${house.id}.webp`;

const entries = [
  [
    "INTJ",
    "Caine",
    "นักวางแผนในโลกส่วนตัว",
    "แม้จะดูเงียบ ๆ แต่ในหัวมีเรื่องน่าสนใจเกิดขึ้นเสมอ",
    "A planner in a world of their own",
    "Quiet on the outside, but something interesting is always going on inside.",
  ],
  [
    "INTP",
    "Mavis",
    "เพื่อนช่างสงสัย",
    "ชอบเก็บคำถามเล็ก ๆ ไปคิดต่อในมุมที่สบายใจ",
    "The curious friend",
    "Loves taking small questions somewhere cosy to think them over.",
  ],
  [
    "ENTJ",
    "Conrad",
    "คนที่คอยพาเราไปข้างหน้า",
    "มองเห็นความเป็นไปได้ และอยากชวนทุกคนเติบโตไปด้วยกัน",
    "The one who leads us forward",
    "Sees what is possible and wants everyone to grow together.",
  ],
  [
    "ENTP",
    "Felix",
    "นักคิดนอกกรอบ",
    "ทุกบทสนทนาคือประตูสู่ไอเดียใหม่ ๆ",
    "The out-of-the-box thinker",
    "Every conversation is a door to new ideas.",
  ],
  [
    "INFJ",
    "Luna",
    "ผู้ฟังที่เข้าใจหัวใจ",
    "มองเห็นความหมายในสิ่งที่คนอื่นอาจมองข้าม",
    "The listener who understands hearts",
    "Finds meaning in what others might miss.",
  ],
  [
    "INFP",
    "Kumo",
    "นักฝันใจนุ่มฟู",
    "มีความสุขกับเรื่องเล็ก ๆ และเชื่อว่าความอ่อนโยนเปลี่ยนโลกได้",
    "The soft and fluffy dreamer",
    "Happy with little things, and believes gentleness can change the world.",
  ],
  [
    "ENFJ",
    "Alfred",
    "เพื่อนที่คอยส่งกำลังใจ",
    "อยากให้ทุกคนรู้ว่าตัวเองมีคุณค่าในแบบที่เป็น",
    "The friend who cheers you on",
    "Wants everyone to know they matter just as they are.",
  ],
  [
    "ENFP",
    "Penny",
    "ประกายสดใสในวันธรรมดา",
    "พร้อมชวนเพื่อนออกไปพบความเป็นไปได้ใหม่เสมอ",
    "A spark in an ordinary day",
    "Always ready to take friends out to find new possibilities.",
  ],
  [
    "ISTJ",
    "Henry",
    "ความสบายใจที่ไว้ใจได้",
    "ค่อย ๆ ดูแลทุกอย่างด้วยความตั้งใจในแบบของตัวเอง",
    "Comfort you can count on",
    "Takes care of everything, carefully, in their own way.",
  ],
  [
    "ISFJ",
    "Charlotte",
    "ผู้ดูแลความสุขเล็ก ๆ",
    "จำรายละเอียดของคนรอบตัวได้ และใส่ใจโดยไม่ต้องเอ่ยคำ",
    "Keeper of small joys",
    "Remembers the little things about everyone and cares without saying a word.",
  ],
  [
    "ESTJ",
    "Aalto",
    "คนเก่งที่พึ่งพาได้",
    "ชอบทำให้เรื่องยุ่ง ๆ กลายเป็นเรื่องที่ทุกคนจัดการได้",
    "The capable one you can lean on",
    "Loves turning a messy situation into something everyone can handle.",
  ],
  [
    "ESFJ",
    "Julian",
    "เจ้าบ้านแสนอบอุ่น",
    "ความสุขคือการได้เห็นคนรอบตัวรู้สึกเหมือนอยู่บ้าน",
    "The warmest host",
    "Happiness is seeing the people around them feel at home.",
  ],
  [
    "ISTP",
    "Jax",
    "นักลองผู้รักอิสระ",
    "ปล่อยให้การลงมือทำพาไปเจอคำตอบทีละนิด",
    "The free-spirited tinkerer",
    "Lets doing things lead, one answer at a time.",
  ],
  [
    "ISFP",
    "Wendy",
    "ศิลปินของช่วงเวลาเล็ก ๆ",
    "เก็บความสวยงามระหว่างทางไว้ในหัวใจเสมอ",
    "Artist of little moments",
    "Always keeps the beauty found along the way in their heart.",
  ],
  [
    "ESTP",
    "Axel",
    "เพื่อนร่วมผจญภัย",
    "พร้อมลองสิ่งใหม่ และทำให้วันนี้มีเรื่องให้ยิ้ม",
    "The adventure buddy",
    "Ready to try new things and give today something to smile about.",
  ],
  [
    "ESFP",
    "Hanni",
    "รอยยิ้มของวงเพื่อน",
    "อยู่กับปัจจุบัน และแบ่งปันความสุขอย่างเป็นธรรมชาติ",
    "The smile of the group",
    "Lives in the moment and shares happiness naturally.",
  ],
] as const;

export const characters = entries.map(
  ([type, name, tagline, description, taglineEn, descriptionEn], i) => ({
    type,
    name,
    tagline,
    description,
    taglineEn,
    descriptionEn,
    house: houses[Math.floor(i / 4)],
    image: `/characters/${String(i + 1).padStart(2, "0")}_${type}.png`,
  }),
);

export type Character = (typeof characters)[number];

export function getCharacter(type: string) {
  return characters.find((c) => c.type === type.toUpperCase());
}

/** A character's short lines in the page's language. */
export function characterText(c: Character, lang: Lang) {
  return lang === "en"
    ? { tagline: c.taglineEn, description: c.descriptionEn }
    : { tagline: c.tagline, description: c.description };
}

/** A house's subtitle ("The house of thinkers") and line in the page's language. */
export function houseText(house: House, lang: Lang) {
  return lang === "en"
    ? { title: house.thaiEn, description: house.descriptionEn }
    : { title: house.thai, description: house.description };
}
