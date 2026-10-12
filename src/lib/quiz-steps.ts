export type SceneStep = {
  kind: "scene";
  id: string;
  badge: string;
  text: string;
  subtext: string;
  image: string;
  imageAlt: string;
  buttonText: string;
};
export type QuestionStep = { kind: "question"; questionIndex: number };
export type VibeStep = {
  kind: "special-vibe";
  id: string;
  text: string;
  subtext: string;
};
export type QuizStep = SceneStep | QuestionStep | VibeStep;

export const VIBES = [
  "สบาย",
  "ใส่ใจ",
  "สนุก",
  "อิสระ",
  "พอดี",
  "เข้าที่เข้าทาง",
  "ตื่นเต้น",
  "มั่นคง",
  "ไม่ยอมแพ้",
  "อบอุ่น",
] as const;

/** True only for the ten words the quiz offers; anything else in a URL is ignored. */
export function isVibe(value: string | undefined): value is (typeof VIBES)[number] {
  return VIBES.some((v) => v === value);
}

const q = (questionIndex: number): QuestionStep => ({ kind: "question", questionIndex });

export const QUIZ_STEPS: QuizStep[] = [
  {
    kind: "scene",
    id: "scene-intro",
    badge: "THE JOURNEY BEGINS",
    text: "ก้าวออกจากความเร่งรีบภายนอก...\nยินดีต้อนรับสู่เส้นทางอันเงียบสงบของ Pawsons",
    subtext: "สูดหายใจลึก ๆ ผ่อนคลาย แล้วมาเริ่มออกเดินทางด้วยกันนะ",
    image: "/characters/06_INFP.png",
    imageAlt: "Kumo เพื่อนก้อนเมฆใจดี",
    buttonText: "เริ่มออกเดินทาง",
  },
  q(0),
  q(1),
  q(2),
  q(3),
  {
    kind: "scene",
    id: "scene-stream",
    badge: "A GENTLE BREATHER",
    text: "หยุดพักสูดหายใจลึก ๆ ริมลำธารใบไม้\nเสียงสายน้ำใสและลมพัดเอื่อย ๆ ช่วยให้ใจค่อย ๆ เบาลง",
    subtext: "ไม่ต้องรีบนะ เดินไปด้วยจังหวะที่สบายที่สุดของคุณ",
    image: "/characters/14_ISFP.png",
    imageAlt: "Wendy ศิลปินใจเย็นริมลำธาร",
    buttonText: "เดินต่อ",
  },
  q(4),
  q(5),
  q(6),
  q(7),
  {
    kind: "scene",
    id: "scene-twilight",
    badge: "TWILIGHT TRAIL",
    text: "แสงแดดยามเย็นเริ่มทอแสงสีพาสเทลอบอุ่น\nรอยเท้าเล็ก ๆ บนผืนหญ้านำทางคุณไปข้างหน้า",
    subtext: "กลิ่นหอมของดอกไม้ลอยมาเบา ๆ ใกล้ถึงที่หมายแล้วล่ะ",
    image: "/characters/10_ISFJ.png",
    imageAlt: "Charlotte กับชาอุ่น ๆ และดอกไม้",
    buttonText: "ตามรอยเท้าไป",
  },
  q(8),
  q(9),
  q(10),
  q(11),
  {
    kind: "special-vibe",
    id: "special-vibe",
    text: "สิ่งที่ขาดไม่ได้ในที่พักใจของคุณคือ…",
    subtext: "เลือก 1 คำที่ตรงกับหัวใจของคุณที่สุดตอนนี้",
  },
  {
    kind: "scene",
    id: "scene-clearing",
    badge: "ALMOST HOME",
    text: "สุดทางเดินคือลานหญ้ากว้างที่แสงแดดอุ่นส่องถึง\nมีเพื่อนตัวน้อยกำลังรอทักทายคุณอยู่ตรงนั้น...",
    subtext: "พร้อมที่จะพบกับเพื่อนที่คล้ายคุณแล้วหรือยัง?",
    image: "/characters/02_INTP.png",
    imageAlt: "Mavis เพื่อนช่างสงสัย",
    buttonText: "พบเพื่อนของคุณ",
  },
];

/** Segments of the 12-part progress bar already filled on each story scene. */
export const SCENE_PROGRESS: Record<string, number> = {
  "scene-intro": 0,
  "scene-stream": 4,
  "scene-twilight": 8,
  "scene-clearing": 12,
};
