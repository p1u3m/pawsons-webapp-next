import Image from "next/image";
import Link from "next/link";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { BannerCard, ChibiStill, kitButton } from "@/components/kit/kit";
import { PageSection } from "@/components/layout/page-layout";
import { characters, houses, houseText } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";

/** A two or three word line for each friend on the home cards, short enough for one line. */
const SHORT: Record<string, [th: string, en: string]> = {
  INTJ: ["นักวางแผน", "The planner"],
  INTP: ["ช่างสงสัย", "The curious one"],
  ENTJ: ["ผู้นำทาง", "The leader"],
  ENTP: ["นักคิดนอกกรอบ", "The idea maker"],
  INFJ: ["ผู้ฟังที่เข้าใจ", "The listener"],
  INFP: ["นักฝันใจนุ่ม", "The dreamer"],
  ENFJ: ["คนให้กำลังใจ", "The cheerleader"],
  ENFP: ["ประกายสดใส", "The spark"],
  ISTJ: ["คนที่ไว้ใจได้", "The steady one"],
  ISFJ: ["ผู้ดูแลใจดี", "The carer"],
  ESTJ: ["คนเก่งพึ่งได้", "The capable one"],
  ESFJ: ["เจ้าบ้านอบอุ่น", "The warm host"],
  ISTP: ["นักลงมือทำ", "The tinkerer"],
  ISFP: ["ศิลปินตัวน้อย", "The artist"],
  ESTP: ["นักผจญภัย", "The adventurer"],
  ESFP: ["รอยยิ้มของแก๊ง", "The smile"],
};

/**
 * The four houses, each a card in its colours with its four friends. On a phone the cards are a
 * row you swipe (one card and the edge of the next), from md a grid.
 */
export async function HouseFriends() {
  const { tr, lang } = await getT();
  return (
    <PageSection
      titleId="home-houses"
      title={tr("สี่บ้าน สิบหกเพื่อน", "Four houses, sixteen friends")}
    >
      <ul
        className={cn(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pt-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "-mx-5 scroll-px-5 px-5 tiny:-mx-2.5 tiny:scroll-px-2.5 tiny:px-2.5",
          "md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4",
        )}
      >
        {houses.map((house) => {
          const theme = HOUSE_THEMES[house.id];
          return (
            <li
              key={house.id}
              style={{ backgroundColor: theme.page }}
              className="w-[82%] shrink-0 snap-start overflow-hidden rounded-(--finch-r-card) shadow-(--finch-ledge) md:w-auto"
            >
              <div style={{ backgroundColor: theme.bar }} className="px-5 py-4">
                <h3 lang="en" className="text-[22px] leading-tight font-bold text-white">
                  {house.name}
                </h3>
                <p className="truncate text-body-sm font-bold text-white/90">
                  {houseText(house, lang).title}
                </p>
              </div>
              <ul className="grid gap-2 p-3">
                {characters
                  .filter((c) => c.house.id === house.id)
                  .map((c) => (
                    <li key={c.type}>
                      <Link
                        href={`/characters/${c.type.toLowerCase()}`}
                        className="press-card flex items-center gap-3 rounded-(--finch-r-tile) bg-white px-3 py-2.5 text-ink [--ledge:rgb(0_0_0/0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        <Image
                          src={`/characters/faces/${c.type}.png`}
                          alt=""
                          width={162}
                          height={124}
                          sizes="60px"
                          className="h-12 w-[63px] shrink-0 rounded-xl object-cover"
                        />
                        <span className="grid min-w-0">
                          <span className="flex items-center gap-2">
                            <span lang="en" className="text-body leading-snug font-bold">
                              {c.name}
                            </span>
                            <span
                              lang="en"
                              style={{ backgroundColor: theme.bar }}
                              className="rounded-full px-2 text-[11px] leading-relaxed font-bold tracking-wide text-white"
                            >
                              {c.type}
                            </span>
                          </span>
                          <span className="truncate text-[13px] leading-snug text-ink-muted">
                            {tr(...SHORT[c.type])}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </PageSection>
  );
}

/** How the lift works, in three short steps. */
export async function LiftSteps() {
  const { tr } = await getT();
  const total = QUIZ_QUESTIONS.length;
  const steps: { emoji: FluentEmojiName; tint: string; title: string; text: string }[] = [
    {
      emoji: "thought_balloon",
      tint: HOUSE_THEMES.lavender.soft,
      title: tr(`ตอบคำถาม ${total} ข้อ`, `Answer ${total} questions`),
      text: tr("เลือกคำตอบที่ใกล้ตัวคุณที่สุด", "Pick what feels most like you"),
    },
    {
      emoji: "sparkles",
      tint: HOUSE_THEMES["forget-me-not"].soft,
      title: tr("ลิฟต์พาคุณขึ้นไป", "The lift takes you up"),
      text: tr("ทุกคำตอบพาคุณใกล้บ้านขึ้น", "Every answer brings you closer to home"),
    },
    {
      emoji: "house",
      tint: HOUSE_THEMES.dandelion.soft,
      title: tr("พบเพื่อนที่เป็นคุณ", "Meet the friend who is you"),
      text: tr("แชร์ผล หรือเก็บไว้ในสมุดสะสม", "Share it or keep it in your book"),
    },
  ];
  return (
    <PageSection titleId="home-steps" title={tr("ขึ้นลิฟต์ยังไง", "How the lift works")}>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((s) => (
          <li
            key={s.emoji}
            className="flex items-start gap-4 rounded-(--finch-r-card) bg-white p-5 shadow-(--finch-ledge) md:p-6"
          >
            <span
              style={{ backgroundColor: s.tint }}
              className="grid size-16 shrink-0 place-items-center rounded-2xl"
            >
              <FluentEmoji name={s.emoji} size={40} outline={false} />
            </span>
            <span className="grid min-w-0 gap-1 pt-1">
              <span className="text-[20px] leading-snug font-bold md:text-[22px]">{s.title}</span>
              <span className="text-body text-ink-muted">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </PageSection>
  );
}

/** The closing nudge back to the quiz, on the Lavender pattern with Hanni peeking in. */
export async function QuizNudge() {
  const { tr } = await getT();
  return (
    <BannerCard
      titleId="home-nudge"
      pattern={houses[0]}
      title={tr("ยังไม่รู้ว่าเป็นตัวไหน?", "Not sure who you are yet?")}
      text={tr(
        "ใช้เวลาไม่กี่นาที แล้วลิฟต์จะเปิดให้คุณเอง",
        "It takes a few minutes, then the lift opens for you.",
      )}
      art={<ChibiStill type="ESFP" size={176} className="h-auto w-full" />}
      action={
        <Link
          href="/quiz"
          className={cn(kitButton({ tone: "quiz", size: "md" }), "font-extrabold")}
        >
          {tr("เริ่มทำควิซ", "Take the quiz")}
        </Link>
      }
    />
  );
}
