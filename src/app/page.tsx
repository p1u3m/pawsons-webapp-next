import Image from "next/image";
import Link from "next/link";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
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
import { characters, getCharacter, houseEmblemSrc, houses } from "@/lib/data";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";

/** One friend from each house, standing on a disc in the colour of their house. */
const HERO = ["INFJ", "INFP", "ISFJ", "ENTP"];
const FEATURED = ["INFP", "ENFP", "ISFJ", "ENTP", "INFJ", "ESFP", "ISTJ", "INTJ"];
/** The fanned result cards: one per house, like the old home's share teaser. */
const SHARE = [
  { type: "INTJ", place: "left-0 bottom-[6%] -rotate-8" },
  { type: "INFP", place: "left-[20%] bottom-[12%] -rotate-3" },
  { type: "ISFJ", place: "left-[40%] bottom-[12%] rotate-3" },
  { type: "ESTP", place: "left-[60%] bottom-[6%] rotate-8" },
];

const pill = "rounded-full bg-(--finch-card) px-3 py-1 text-caption font-bold text-ink";

function SeeAll({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="finch-press min-h-11 content-center px-1 text-body-sm font-bold text-(--finch-bar) underline decoration-2 underline-offset-4"
    >
      ดูทั้งหมด
    </Link>
  );
}

export default function FinchHome() {
  const hero = HERO.map((t) => getCharacter(t)!);
  const featured = FEATURED.map((t) => getCharacter(t)!);
  const steps = [
    {
      house: houses[0],
      art: <span className="text-heading leading-none font-bold">{QUIZ_QUESTIONS.length}</span>,
      title: "ตอบคำถามสั้นๆ",
      desc: `${QUIZ_QUESTIONS.length} ข้อ เลือกข้อที่ใกล้ใจที่สุด ไม่มีถูกผิด`,
    },
    {
      house: houses[1],
      art: (
        <span className="flex gap-1">
          {["ENFP", "ISFJ", "INTJ"].map((type) => (
            <FriendFace key={type} type={type} className="w-8" />
          ))}
        </span>
      ),
      title: "เจอเพื่อนของคุณ",
      desc: `หนึ่งใน ${characters.length} ตัว พร้อมบ้านที่ใจเราอยู่`,
    },
    {
      house: houses[2],
      art: (
        <span className="grid size-12 place-items-center rounded-full bg-(--finch-card)">
          <ShareNetworkIcon size={24} weight="bold" />
        </span>
      ),
      title: "แชร์ให้เพื่อนดู",
      desc: "บันทึกการ์ดผลลัพธ์เป็นภาพ แล้วส่งต่อได้ทันที",
    },
  ];

  return (
    <FinchPage>
      <FinchCard className="relative grid justify-items-center gap-7 px-5 pt-8 pb-8 text-center">
        <Image
          src="/logos/Logo_main.svg"
          width={220}
          height={46}
          alt="Pawsons"
          priority
          className="mx-auto mb-5 h-10 w-auto"
        />
        <ul
          className="flex w-full max-w-[19rem] items-end justify-center -space-x-2"
          aria-hidden="true"
        >
          {hero.map((c, i) => (
            <li
              key={c.type}
              style={{ backgroundColor: HOUSE_THEMES[c.house.id].page }}
              className={`relative aspect-square max-w-[76px] min-w-0 flex-1 rounded-full ring-4 ring-(--finch-card) ${
                i === 1 || i === 2 ? "mb-4" : ""
              }`}
            >
              <Chibi
                type={c.type}
                size={104}
                priority
                className="absolute bottom-1 left-1/2 h-auto w-[136%] max-w-none -translate-x-1/2"
              />
            </li>
          ))}
        </ul>

        <h1 className="text-heading leading-[1.15] font-bold tracking-tight">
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
        {steps.map((s, i) => (
          <li
            key={s.title}
            style={{ backgroundColor: HOUSE_THEMES[s.house.id].soft }}
            className="grid grid-cols-[88px_1fr] items-center gap-4 rounded-(--finch-r-card) p-4 shadow-(--finch-ledge)"
          >
            <span aria-hidden="true" className="grid min-h-14 place-items-center">
              {s.art}
            </span>
            <span className="grid gap-1">
              <span className="text-body font-bold">
                <span className="sr-only">ขั้นที่ {i + 1}: </span>
                {s.title}
              </span>
              <span className="text-body-sm text-ink/65">{s.desc}</span>
            </span>
          </li>
        ))}
      </ol>

      <FinchSectionTitle action={<SeeAll href={"/houses"} />}>
        สี่บ้าน สี่แบบของความสบายใจ
      </FinchSectionTitle>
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
                <Image src={houseEmblemSrc(h)} width={84} height={120} alt="" />
                <span lang="en" className={pill}>
                  {h.name}
                </span>
                <span className="text-caption leading-snug text-ink/65">{h.thai}</span>
              </FinchLinkCard>
            </li>
          );
        })}
      </ul>

      <FinchSectionTitle action={<SeeAll href={"/characters"} />}>เพื่อนตัวน้อย</FinchSectionTitle>
      <ul className="finch-snap -mx-4 px-4">
        {featured.map((c) => {
          const t = HOUSE_THEMES[c.house.id];
          return (
            <li key={c.type} className="w-40">
              <FinchLinkCard
                href={`/characters/${c.type.toLowerCase()}`}
                className="grid h-full content-start gap-2 overflow-hidden p-1.5 pb-3"
              >
                <span
                  style={{ backgroundColor: t.soft }}
                  className="grid aspect-square place-items-center rounded-(--finch-r-tile)"
                >
                  <Chibi type={c.type} size={100} />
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
      </ul>

      <section
        aria-labelledby="share-title"
        style={{ backgroundColor: HOUSE_THEMES.clover.soft }}
        className="grid gap-5 rounded-(--finch-r-card) p-5 shadow-(--finch-ledge) md:grid-cols-2 md:items-center md:p-8"
      >
        <div className="grid justify-items-start gap-3">
          <h2 id="share-title" className="text-title font-bold">
            ผลของคุณ ส่งต่อได้เป็นการ์ด
          </h2>
          <p className="text-body-sm text-ink/70">
            ทุกคนที่ทำควิซจะได้การ์ดของเพื่อนตัวนั้น บันทึกเป็นภาพไว้อวด หรือชวนเพื่อนมาลองด้วยกัน
          </p>
          <Link href="/results/infp" className={finchButton("white")}>
            ดูผลตัวอย่าง
          </Link>
        </div>
        <div aria-hidden="true" className="relative mx-auto aspect-[4/3] w-full max-w-[320px]">
          {SHARE.map((card) => {
            const c = getCharacter(card.type)!;
            return (
              <div
                key={card.type}
                className={`absolute grid w-[40%] origin-bottom gap-1.5 rounded-(--finch-r-tile) bg-(--finch-card) p-1.5 shadow-(--finch-ledge) ${card.place}`}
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
