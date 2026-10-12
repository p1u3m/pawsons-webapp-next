import Image from "next/image";
import Link from "next/link";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
import { FriendFace } from "@/components/character-ui";
import { pillButton } from "@/components/pill-button";
import { LinkTile, TextTile, houseVars } from "@/components/tiles";
import {
  characters,
  getCharacter,
  houseSigilSrc,
  houses,
  questions,
} from "@/lib/data";

const sampleType = "INFP";

/** Three steps from the first question to a card to send a friend. */
export function HowItWorks() {
  const steps = [
    {
      tone: "bg-lavender",
      art: (
        <span aria-hidden="true" className="text-[64px] leading-none text-ink">
          {questions.length}
        </span>
      ),
      title: "ตอบคำถามสั้น ๆ",
      desc: `${questions.length} ข้อ เลือกข้อที่ใกล้ใจที่สุด ไม่มีถูกผิด`,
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
      <h2 id="houses-title" className="text-title md:text-heading">
        สี่บ้าน สี่แบบของความสบายใจ
      </h2>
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
              width={80}
              height={80}
              className="size-16"
            />
            <span className="grid gap-1">
              <span lang="en" className="text-body font-bold">
                {house.name}
              </span>
              <span className="text-body-sm text-balance">{house.thai}</span>
              <span lang="en" className="text-body-sm text-balance">
                {house.motto}
              </span>
            </span>
          </LinkTile>
        ))}
      </div>
    </section>
  );
}

/** A sample of the result card people share, with a way to see the full result. */
export function ShareTeaser() {
  const c = getCharacter(sampleType);
  if (!c) return null;
  return (
    <section
      aria-labelledby="share-title"
      style={houseVars(c.house)}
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
        <Link href={`/results/${c.type.toLowerCase()}`}
          className={pillButton({ variant: "secondary" })}>
          ดูผลตัวอย่าง
        </Link>
      </div>
      <div className="mx-auto grid w-full max-w-[300px] gap-3 rounded-card-sm bg-cream p-3 text-ink shadow-ledge md:justify-self-end">
        <span className="relative block aspect-square overflow-hidden rounded-tile bg-(--band)">
          <Image
            src={c.image}
            alt=""
            fill
            sizes="300px"
            className="object-contain p-[8%]"
          />
        </span>
        <span className="grid gap-1 px-1.5 pb-1.5">
          <span className="flex items-center justify-between gap-2 text-lead font-bold">
            <span lang="en">{c.name}</span>
            <span className="rounded-full bg-(--band) px-2.5 py-0.5 text-caption font-bold text-(--house-ink)">
              {c.type}
            </span>
          </span>
          <span className="text-body-sm text-ink-muted">{c.tagline}</span>
        </span>
      </div>
    </section>
  );
}

/** The closing nudge back to the quiz. */
export function QuizInvite() {
  return (
    <TextTile
      aria-labelledby="invite-title"
      className="bg-dandelion shadow-none md:p-14"
    >
      <h2
        id="invite-title"
        className="text-[clamp(32px,6vw,48px)] leading-[1.1] tracking-[-0.02em] text-balance"
      >
        พร้อมเจอเพื่อนของคุณหรือยัง?
      </h2>
      <p className="max-w-[36ch] text-body text-ink-soft text-pretty">
        ใช้เวลาไม่กี่นาที แล้วค่อย ๆ ทำความรู้จักตัวเองไปพร้อมกัน
      </p>
      <Link href="/quiz" className={pillButton()}>
        เริ่มทำควิซ
      </Link>
    </TextTile>
  );
}
