export const houses = [
  {
    id: "lavender",
    name: "Lavender",
    thai: "บ้านของนักคิด",
    groupTitle: "THE VISIONARIES",
    color: "#EEE9F5",
    ink: "#674277",
    badgeColor: "#74549E",
    sigil: "sigils/purple.svg",
    description: "พื้นที่ให้ความสงสัยได้เติบโต และทุกความคิดได้เป็นตัวเอง",
    motto: "A little wonder goes a long way.",
  },
  {
    id: "clover",
    name: "Clover",
    thai: "บ้านของหัวใจอ่อนโยน",
    groupTitle: "THE VELVETEENS",
    color: "#EAF7E8",
    ink: "#173E2C",
    badgeColor: "#459273",
    sigil: "sigils/green.svg",
    description: "โอบกอดความรู้สึก ความฝัน และสิ่งเล็ก ๆ ที่มีความหมาย",
    motto: "Soft hearts make a lovely world.",
  },
  {
    id: "forget-me-not",
    name: "Forget-me-not",
    thai: "บ้านของความใส่ใจ",
    groupTitle: "THE VIGILS",
    color: "#EEF6FF",
    ink: "#183B64",
    badgeColor: "#447EB9",
    sigil: "sigils/blue.svg",
    description: "ความอบอุ่นจากคนที่อยู่ข้าง ๆ และรายละเอียดที่ไม่เคยถูกลืม",
    motto: "It’s the little things that matter.",
  },
  {
    id: "dandelion",
    name: "Dandelion",
    thai: "บ้านของนักสำรวจ",
    groupTitle: "THE VOYAGEURS",
    color: "#FFF7D7",
    ink: "#493A0E",
    badgeColor: "#BD7A38",
    sigil: "sigils/yellow.svg",
    description: "เปิดประตูให้วันธรรมดาได้พาเราไปพบเรื่องใหม่ ๆ",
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
    "นักวางแผนที่มีโลกเล็ก ๆ ของตัวเอง",
    "แม้จะดูเงียบ ๆ แต่ในหัวมีเรื่องน่าสนใจเกิดขึ้นเสมอ",
  ],
  ["INTP", "Mavis", "เพื่อนช่างสงสัย", "ชอบเก็บคำถามเล็ก ๆ ไปคิดต่อในมุมที่สบายใจ"],
  [
    "ENTJ",
    "Conrad",
    "คนที่คอยพาเราไปข้างหน้า",
    "มองเห็นความเป็นไปได้ และอยากชวนทุกคนเติบโตไปด้วยกัน",
  ],
  ["ENTP", "Felix", "นักคิดนอกกรอบ", "ทุกบทสนทนาคือประตูสู่ไอเดียใหม่ ๆ"],
  ["INFJ", "Luna", "ผู้ฟังที่เข้าใจหัวใจ", "มองเห็นความหมายในสิ่งที่คนอื่นอาจมองข้าม"],
  [
    "INFP",
    "Kumo",
    "นักฝันใจนุ่มฟู",
    "มีความสุขกับเรื่องเล็ก ๆ และเชื่อว่าความอ่อนโยนเปลี่ยนโลกได้",
  ],
  ["ENFJ", "Alfred", "เพื่อนที่คอยส่งกำลังใจ", "อยากให้ทุกคนรู้ว่าตัวเองมีคุณค่าในแบบที่เป็น"],
  ["ENFP", "Penny", "ประกายสดใสในวันธรรมดา", "พร้อมชวนเพื่อนออกไปพบความเป็นไปได้ใหม่เสมอ"],
  ["ISTJ", "Henry", "ความสบายใจที่ไว้ใจได้", "ค่อย ๆ ดูแลทุกอย่างด้วยความตั้งใจในแบบของตัวเอง"],
  [
    "ISFJ",
    "Charlotte",
    "ผู้ดูแลความสุขเล็ก ๆ",
    "จำรายละเอียดของคนรอบตัวได้ และใส่ใจโดยไม่ต้องเอ่ยคำ",
  ],
  ["ESTJ", "Aalto", "คนเก่งที่พึ่งพาได้", "ชอบทำให้เรื่องยุ่ง ๆ กลายเป็นเรื่องที่ทุกคนจัดการได้"],
  ["ESFJ", "Julian", "เจ้าบ้านแสนอบอุ่น", "ความสุขคือการได้เห็นคนรอบตัวรู้สึกเหมือนอยู่บ้าน"],
  ["ISTP", "Jax", "นักลองผู้รักอิสระ", "ปล่อยให้การลงมือทำพาไปเจอคำตอบทีละนิด"],
  ["ISFP", "Wendy", "ศิลปินของช่วงเวลาเล็ก ๆ", "เก็บความสวยงามระหว่างทางไว้ในหัวใจเสมอ"],
  ["ESTP", "Axel", "เพื่อนร่วมผจญภัย", "พร้อมลองสิ่งใหม่ และทำให้วันนี้มีเรื่องให้ยิ้ม"],
  ["ESFP", "Hanni", "รอยยิ้มของวงเพื่อน", "อยู่กับปัจจุบัน และแบ่งปันความสุขอย่างเป็นธรรมชาติ"],
] as const;

export const characters = entries.map(([type, name, tagline, description], i) => ({
  type,
  name,
  tagline,
  description,
  house: houses[Math.floor(i / 4)],
  image: `/characters/${String(i + 1).padStart(2, "0")}_${type}.png`,
}));

export type Character = (typeof characters)[number];

export function getCharacter(type: string) {
  return characters.find((c) => c.type === type.toUpperCase());
}
