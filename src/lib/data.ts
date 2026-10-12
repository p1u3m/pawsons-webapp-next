export const houses = [
  {
    id: "lavender",
    name: "Lavender",
    thai: "บ้านของนักคิด",
    groupTitle: "THE VISIONARIES",
    color: "#EEE9F5",
    gradientStart: "#FAF8FC",
    gradientEnd: "#EAE0FC",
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
    gradientStart: "#F9FBF5",
    gradientEnd: "#DBEED5",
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
    gradientStart: "#F8FAFC",
    gradientEnd: "#DCECFB",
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
    gradientStart: "#FCFAF3",
    gradientEnd: "#F9EBBB",
    ink: "#493A0E",
    badgeColor: "#BD7A38",
    sigil: "sigils/yellow.svg",
    description: "เปิดประตูให้วันธรรมดาได้พาเราไปพบเรื่องใหม่ ๆ",
    motto: "Let the day surprise you.",
  },
] as const;

export type House = (typeof houses)[number];

export const houseSigilSrc = (house: House) => `/houses/${house.sigil}`;

export function houseBackground(house: House) {
  return `linear-gradient(145deg, ${house.gradientStart} 0%, ${house.color} 55%, ${house.gradientEnd} 100%)`;
}
