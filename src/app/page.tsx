import Image from "next/image";
import Link from "next/link";
import { ListChecksIcon, ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
import { FriendFace } from "@/components/character-ui";
import {
  Chibi,
  FinchCard,
  FinchLinkCard,
  FinchPage,
  FinchSectionTitle,
  finchButton,
} from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { SnapStrip } from "@/components/finch/snap-strip";
import { characters, getCharacter, houseEmblemSrc, houses } from "@/lib/data";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";

/**
 * Five friends from all four houses, each on a disc in the colour of their house,
 * overlapping in depth: the middle one nearest, the ends farthest (smaller, higher, paler).
 */
const HERO = ["ENTP", "INFJ", "INFP", "ISFJ", "ESTP"];
const HERO_DEPTH = [2, 1, 0, 1, 2];
const heroDepth = [
  "z-30 w-22 md:w-32",
  "z-20 -mx-5 mb-4 w-17 md:-mx-7 md:mb-6 md:w-25",
  "z-10 mb-8 w-13 md:mb-11 md:w-19",
];
/**
 * Farther friends fade toward white but stay solid (no see-through): contrast then
 * brightness mixes each colour with white, 15% for the middle pair and 30% for the ends.
 * On the disc and friend only, so the white ring that separates them stays as it is.
 */
const heroFade = [
  "",
  "[filter:contrast(.74)_brightness(1.15)]",
  "[filter:contrast(.54)_brightness(1.3)]",
];
const FEATURED = ["INFP", "ENFP", "ISFJ", "ENTP", "INFJ", "ESFP", "ISTJ", "INTJ"];
/** The fanned result cards: one per house, like the old home's share teaser. */
const SHARE = [
  { type: "INTJ", place: "left-[2%] bottom-[8%] z-10 -rotate-10" },
  { type: "INFP", place: "left-[21%] bottom-[16%] z-20 -rotate-4" },
  { type: "ISFJ", place: "left-[41%] bottom-[16%] z-30 rotate-4" },
  { type: "ESTP", place: "left-[60%] bottom-[8%] z-20 rotate-10" },
];

const pill = "rounded-full bg-(--finch-card) px-3 py-1 text-caption font-bold text-ink";

export default function FinchHome() {
  const hero = HERO.map((t) => getCharacter(t)!);
  // All friends: the featured eight first (the first desktop page), then the rest.
  const friends = [
    ...FEATURED.map((t) => getCharacter(t)!),
    ...characters.filter((c) => !FEATURED.includes(c.type)),
  ];
  const steps = [
    {
      house: houses[0],
      art: (
        <span className="grid size-16 place-items-center rounded-full bg-(--finch-card)">
          <ListChecksIcon size={32} weight="bold" />
        </span>
      ),
      title: "ตอบคำถามสั้นๆ",
      desc: `${QUIZ_QUESTIONS.length} ข้อ เลือกข้อที่ใกล้ใจที่สุด ไม่มีถูกผิด`,
    },
    {
      house: houses[1],
      art: (
        <span className="flex -space-x-3">
          {["ENFP", "ISFJ", "INTJ"].map((type) => (
            <FriendFace key={type} type={type} className="w-10" />
          ))}
        </span>
      ),
      title: "เจอเพื่อนของคุณ",
      desc: `หนึ่งใน ${characters.length} ตัว พร้อมบ้านที่ใจเราอยู่`,
    },
    {
      house: houses[2],
      art: (
        <span className="grid size-16 place-items-center rounded-full bg-(--finch-card)">
          <ShareNetworkIcon size={32} weight="bold" />
        </span>
      ),
      title: "แชร์ให้เพื่อนดู",
      desc: "บันทึกการ์ดผลลัพธ์เป็นภาพ แล้วส่งต่อได้ทันที",
    },
  ];

  return (
    <FinchPage>
      <FinchCard className="relative grid justify-items-center gap-6 px-5 pt-8 pb-8 text-center md:py-12">
        <Image
          src="/logos/Logo_main.svg"
          width={220}
          height={46}
          alt="Pawsons"
          priority
          className="mx-auto h-10 w-auto"
        />
        <ul className="flex w-full items-end justify-center pt-8" aria-hidden="true">
          {hero.map((c, i) => (
            <li
              key={c.type}
              className={`relative aspect-square shrink-0 rounded-full ring-4 ring-(--finch-card) ${heroDepth[HERO_DEPTH[i]]}`}
            >
              <span
                style={{ backgroundColor: HOUSE_THEMES[c.house.id].page }}
                className={`absolute inset-0 rounded-full ${heroFade[HERO_DEPTH[i]]}`}
              >
                <Chibi
                  type={c.type}
                  size={176}
                  priority
                  className="absolute bottom-1 left-1/2 h-auto w-[136%] max-w-none -translate-x-1/2"
                />
              </span>
            </li>
          ))}
        </ul>

        <h1 className="text-heading leading-[1.15] font-bold tracking-tight md:text-[clamp(2rem,4.5vw,2.75rem)]">
          คุณคือตัวละคร
          <br />
          ไหนในบ้านของเรา?
        </h1>

        <ul className="flex flex-wrap justify-center gap-2" aria-label="ควิซนี้มี">
          {[
            { text: `${QUIZ_QUESTIONS.length} คำถาม`, house: houses[0] },
            { text: `${characters.length} ตัวละคร`, house: houses[1] },
            { text: `${houses.length} บ้าน`, house: houses[2] },
          ].map((p) => (
            <li
              key={p.text}
              style={{
                backgroundColor: HOUSE_THEMES[p.house.id].soft,
                color: HOUSE_THEMES[p.house.id].bar,
              }}
              className="rounded-full px-3.5 py-1 text-body-sm font-bold"
            >
              {p.text}
            </li>
          ))}
        </ul>

        <Link href="/quiz" className={`${finchButton("accent")} min-w-48`}>
          เริ่มทำควิซ
        </Link>
      </FinchCard>

      <FinchSectionTitle>ง่ายๆ แค่สามขั้น</FinchSectionTitle>
      <ol className="grid gap-3 md:grid-cols-3">
        {steps.map((s) => (
          <li
            key={s.title}
            style={{ backgroundColor: HOUSE_THEMES[s.house.id].soft }}
            className="grid grid-cols-[96px_1fr] items-center gap-4 rounded-(--finch-r-card) p-4 shadow-(--finch-ledge) md:grid-cols-1 md:content-start md:justify-items-center md:gap-3 md:p-5 md:text-center"
          >
            <span aria-hidden="true" className="grid min-h-16 place-items-center">
              {s.art}
            </span>
            <span className="grid gap-1 md:justify-items-center">
              <span className="text-body font-bold">{s.title}</span>
              <span className="text-body-sm text-ink/65">{s.desc}</span>
            </span>
          </li>
        ))}
      </ol>

      <FinchSectionTitle>สี่บ้าน สี่แบบของความสบายใจ</FinchSectionTitle>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {houses.map((h) => {
          const t = HOUSE_THEMES[h.id];
          return (
            <li key={h.id}>
              <FinchLinkCard
                href={`/houses/${h.id}`}
                style={{ backgroundColor: t.soft }}
                className="grid justify-items-center gap-2 px-3 pt-5 pb-4 text-center"
              >
                <Image
                  src={houseEmblemSrc(h)}
                  width={112}
                  height={160}
                  alt=""
                  className="h-36 w-auto md:h-40"
                />
                <span lang="en" className={pill}>
                  {h.name}
                </span>
                <span className="text-caption leading-snug text-ink/65">{h.thai}</span>
              </FinchLinkCard>
            </li>
          );
        })}
      </ul>

      <SnapStrip title="เพื่อนตัวน้อย">
        {friends.map((c) => {
          const t = HOUSE_THEMES[c.house.id];
          return (
            <li key={c.type}>
              <FinchLinkCard
                href={`/characters/${c.type.toLowerCase()}`}
                className="grid h-full content-start gap-2 overflow-hidden p-1.5 pb-3"
              >
                <span
                  style={{ backgroundColor: t.soft }}
                  className="grid aspect-square place-items-center rounded-(--finch-r-tile)"
                >
                  <Chibi type={c.type} size={160} className="h-auto w-[86%] md:w-4/5" />
                </span>
                <span className="flex items-center justify-between gap-2 px-1.5">
                  <span lang="en" className="text-body font-bold">
                    {c.name}
                  </span>
                  <span
                    style={{ backgroundColor: t.soft, color: t.bar }}
                    className="rounded-full px-2 py-0.5 text-caption font-bold"
                  >
                    {c.type}
                  </span>
                </span>
                <span className="line-clamp-2 px-1.5 text-caption text-ink/65">{c.tagline}</span>
              </FinchLinkCard>
            </li>
          );
        })}
      </SnapStrip>

      <section
        aria-labelledby="share-title"
        style={{ backgroundColor: HOUSE_THEMES.clover.soft }}
        className="grid gap-6 rounded-(--finch-r-card) p-6 shadow-(--finch-ledge) md:grid-cols-2 md:items-center md:gap-10 md:px-10 md:py-8"
      >
        <div className="grid justify-items-center gap-3 text-center md:order-first md:justify-items-start md:text-left">
          <h2 id="share-title" className="text-title font-bold">
            ทำควิซเสร็จแล้ว
            <br />
            แชร์การ์ดให้เพื่อนดูได้ด้วยนะ
          </h2>
          <p className="max-w-md text-body-sm text-ink/70">
            ได้เป็นเพื่อนตัวไหน ก็เซฟการ์ดเก็บไว้ หรือส่งให้เพื่อนดูได้เลย แล้วชวนมาเล่นด้วยกันสิ
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2 md:justify-start">
            <Link href="/quiz" className={finchButton("accent")}>
              เริ่มทำควิซ
            </Link>
            <Link href="/results/infp" className={finchButton("white")}>
              ดูผลตัวอย่าง
            </Link>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative order-first mx-auto aspect-[5/3] w-full max-w-sm"
        >
          {SHARE.map((card) => {
            const c = getCharacter(card.type)!;
            return (
              <div
                key={card.type}
                className={`absolute grid w-[38%] origin-bottom gap-1.5 rounded-(--finch-r-tile) bg-(--finch-card) p-1.5 shadow-(--finch-ledge) ${card.place}`}
              >
                <span
                  style={{ backgroundColor: HOUSE_THEMES[c.house.id].soft }}
                  className="relative block aspect-square overflow-hidden rounded-tile"
                >
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="130px"
                    className="object-contain p-[8%]"
                  />
                </span>
                <span className="block h-2.5 w-2/3 rounded-full bg-ink/10" />
                <span className="mb-1 block h-2 w-1/2 rounded-full bg-ink/5" />
              </div>
            );
          })}
        </div>
      </section>
    </FinchPage>
  );
}
