import Image from "next/image";
import Link from "next/link";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
import { FriendFace } from "@/components/character-ui";
import { pillButton, textLink } from "@/components/pill-button";
import { LinkTile, TextTile, houseVars } from "@/components/tiles";
import { characters, getCharacter, houseSigilSrc, houses } from "@/lib/data";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

const sampleType = "INFP";

/** Three steps from the first question to a card to send a friend. */
export function HowItWorks() {
  const steps = [
    {
      tone: "bg-lavender",
      art: (
        <span aria-hidden="true" className="text-[64px] leading-none text-ink">
          {QUIZ_QUESTIONS.length}
        </span>
      ),
      title: "ตอบคำถามสั้น ๆ",
      desc: `${QUIZ_QUESTIONS.length} ข้อ เลือกข้อที่ใกล้ใจที่สุด ไม่มีถูกผิด`,
    },
    {
      tone: "bg-clover",
      art: (
        <span aria-hidden="true" className="flex gap-1 md:gap-1.5">
          {["ENFP", "ISFJ", "INTJ"].map((type) => (
            <FriendFace key={type} type={type} className="w-8 md:w-12" />
          ))}
        </span>
      ),
      title: "เจอเพื่อนของคุณ",
      desc: `หนึ่งใน ${characters.length} ตัว พร้อมบ้านที่ใจเราอยู่`,
    },
    {
      tone: "bg-forget",
      art: (
        <span
          aria-hidden="true"
          className="grid size-14 place-items-center rounded-full bg-cream text-ink"
        >
          <ShareNetworkIcon size={28} weight="bold" />
        </span>
      ),
      title: "แชร์ให้เพื่อนดู",
      desc: "บันทึกการ์ดผลลัพธ์เป็นภาพ แล้วส่งต่อได้ทันที",
    },
  ];

  return (
    <section aria-labelledby="how-title" className="grid gap-5">
      <h2 id="how-title" className="text-title md:text-heading">
        ง่าย ๆ แค่สามขั้น
      </h2>
      <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`grid grid-cols-[104px_1fr] items-center gap-4 rounded-card-sm p-5 md:grid-cols-1 md:justify-items-start md:gap-5 md:p-6 ${step.tone}`}
          >
            <span className="grid min-h-14 place-items-center md:justify-items-start">
              {step.art}
            </span>
            <span className="grid gap-1">
              <span className="text-lead font-bold">
                <span className="sr-only">ขั้นที่ {i + 1}: </span>
                {step.title}
              </span>
              <span className="text-body-sm text-ink-soft">{step.desc}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The four houses as real content: sigil, name and motto in each house colour. */
export function HouseStrip() {
  return (
    <section aria-labelledby="houses-title" className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <h2 id="houses-title" className="text-title md:text-heading">
          สี่บ้าน สี่แบบของความสบายใจ
        </h2>
        <Link href="/houses" className={textLink}>
          ดูทุกบ้าน <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {houses.map((house) => (
          <LinkTile
            key={house.id}
            href={`/houses/${house.id}`}
            style={houseVars(house)}
            className="bg-(--band) text-(--house-ink)"
          >
            <Image
              src={houseSigilSrc(house)}
              alt=""
              width={96}
              height={96}
              className="size-20 md:size-24"
            />
            <span className="grid justify-items-center gap-2">
              <span
                lang="en"
                className="rounded-full bg-cream px-3.5 py-1 text-body-sm font-semibold"
              >
                {house.name}
              </span>
              <span className="text-body-sm text-balance">{house.thai}</span>
            </span>
          </LinkTile>
        ))}
      </div>
    </section>
  );
}

/** Four result cards stacked as placeholders, one per house, with a way to see a real result. */
export function ShareTeaser() {
  const cards = [
    {
      type: "INTJ",
      tone: "bg-lavender",
      place: "left-0 bottom-[6%] rotate-[-8deg]",
    },
    {
      type: "INFP",
      tone: "bg-green/20",
      place: "left-[20%] bottom-[12%] rotate-[-3deg]",
    },
    {
      type: "ISFJ",
      tone: "bg-forget",
      place: "left-[40%] bottom-[12%] rotate-[3deg]",
    },
    {
      type: "ESTP",
      tone: "bg-dandelion",
      place: "left-[60%] bottom-[6%] rotate-[8deg]",
    },
  ];
  return (
    <section
      aria-labelledby="share-title"
      style={houseVars(houses[1])}
      className="grid items-center gap-6 rounded-card bg-(--band) p-6 text-(--house-ink) md:grid-cols-2 md:gap-10 md:p-12"
    >
      <div className="grid justify-items-start gap-4">
        <h2 id="share-title" className="text-title md:text-heading">
          ผลของคุณ ส่งต่อได้เป็นการ์ด
        </h2>
        <p className="max-w-[40ch] text-body text-pretty">
          ทุกคนที่ทำควิซจะได้การ์ดของเพื่อนตัวนั้น พร้อมบันทึกเป็นภาพ
          ไว้อวดหรือชวนเพื่อนมาลองด้วยกัน
        </p>
        <Link
          href={`/results/${sampleType.toLowerCase()}`}
          className={pillButton({ variant: "secondary" })}
        >
          ดูผลตัวอย่าง
        </Link>
      </div>
      <div
        aria-hidden="true"
        className="relative mx-auto aspect-[4/3] w-full max-w-[340px] md:justify-self-end"
      >
        {cards.map((card) => (
          <div
            key={card.tone}
            className={`absolute grid w-[40%] origin-bottom gap-2 rounded-card-sm bg-cream p-2 shadow-ledge ${card.place}`}
          >
            <span
              className={`relative block aspect-square overflow-hidden rounded-tile ${card.tone}`}
            >
              <Image
                src={getCharacter(card.type)?.image ?? ""}
                alt=""
                fill
                sizes="(max-width: 767px) 40vw, 180px"
                className="object-contain p-[6%]"
              />
            </span>
            <span className="block h-3.5 w-2/3 rounded-full bg-ink/8" />
            <span className="mb-1 block h-3 w-1/2 rounded-full bg-ink/5" />
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * The closing nudge back to the quiz. With `house` it takes the house pattern and ink of the
 * surrounding page (needs houseVars on an ancestor), otherwise the dandelion tint.
 */
export async function QuizInvite({ house = false }: { house?: boolean }) {
  const { tr } = await getT();
  return (
    <TextTile
      aria-labelledby="invite-title"
      className={cn(
        "shadow-none md:p-14",
        house ? "pattern-tile bg-transparent text-(--house-ink)" : "bg-dandelion",
      )}
    >
      <h2
        id="invite-title"
        className="text-[clamp(32px,6vw,48px)] leading-[1.1] tracking-[-0.02em] text-balance"
      >
        {tr("พร้อมเจอเพื่อนของคุณหรือยัง?", "Ready to meet your friend?")}
      </h2>
      <p
        className={cn(
          "max-w-[36ch] text-body text-pretty",
          house ? "text-(--house-ink)" : "text-ink-soft",
        )}
      >
        {tr(
          "ใช้เวลาไม่กี่นาที แล้วค่อย ๆ ทำความรู้จักตัวเองไปพร้อมกัน",
          "It only takes a few minutes, and you get to know yourself along the way.",
        )}
      </p>
      <Link href="/quiz" className={pillButton()}>
        {tr("เริ่มทำควิซ", "Take the quiz")}
      </Link>
    </TextTile>
  );
}
