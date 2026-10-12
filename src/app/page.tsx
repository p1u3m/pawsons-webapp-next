import Image from "next/image";
import Link from "next/link";
import { FriendFace } from "@/components/character-ui";
import { HeroChibis } from "@/components/hero-chibis";
import {
  HouseStrip,
  HowItWorks,
  QuizInvite,
  ShareTeaser,
} from "@/components/home-sections";
import { pillButton, textLink } from "@/components/pill-button";
import { LinkTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc, questions } from "@/lib/data";

const destinations = [
  {
    href: "/characters",
    title: "Characters",
    desc: `ทำความรู้จักเพื่อนทั้ง ${characters.length} ตัว`,
    tone: "bg-lavender",
    art: (
      <span className="grid grid-cols-[repeat(2,44px)] gap-1.5">
        {["INTJ", "ENFP", "ISFJ", "ESTP"].map((type) => (
          <FriendFace key={type} type={type} className="w-11" />
        ))}
      </span>
    ),
  },
  {
    href: "/houses",
    title: "Four Houses",
    desc: `บ้าน ${houses.length} หลัง ตามนิสัยที่ใกล้กัน`,
    tone: "bg-clover",
    art: (
      <span className="flex">
        {houses.map((house) => (
          <Image
            key={house.id}
            src={houseSigilSrc(house)}
            alt=""
            width={80}
            height={80}
            className="-mx-1 size-8 xs:size-11"
          />
        ))}
      </span>
    ),
  },
  {
    href: "/contents",
    title: "Little Stories",
    desc: "เรื่องเล็ก ๆ จากบ้านของเพื่อน ๆ",
    tone: "bg-forget",
    art: <FriendFace type="INFP" className="w-16" />,
  },
  {
    href: "/shop",
    title: "Bring a friend home",
    desc: "ตุ๊กตาและของน่ารักจากเพื่อน ๆ",
    tone: "bg-dandelion",
    art: <FriendFace type="ESFP" className="w-16" />,
  },
];

export default function Home() {
  return (
    <div className="wrap grid gap-14 pt-6 pb-16 md:gap-20 md:pt-10">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <TextTile
          aria-labelledby="home-title"
          className="col-span-2 bg-dandelion shadow-none md:row-span-2"
        >
          <h1
            id="home-title"
            className="text-[clamp(30px,8vw,38px)] leading-[1.1] tracking-[-0.025em] text-balance md:text-[clamp(44px,5vw,64px)]"
          >
            A little place
            <br />
            to be you.
          </h1>
          <p className="max-w-[34ch] text-body text-ink-soft text-pretty">
            พักเรื่องวุ่นวายไว้สักครู่ แล้วค่อย ๆ รู้จักตัวเอง
            ผ่านเพื่อนตัวน้อยในโลกของ Pawsons
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link href="/quiz" className={pillButton()}>
              ค้นหาเพื่อนของคุณ
            </Link>
            <Link href="/characters" className={textLink}>
              ดูเพื่อนทั้งหมด <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul
            aria-label="Pawsons โดยสังเขป"
            className="flex flex-wrap gap-2 text-body-sm font-medium"
          >
            {[
              `${characters.length} เพื่อน`,
              `${houses.length} บ้าน`,
              `${questions.length} คำถาม`,
            ].map((item) => (
              <li key={item} className="rounded-full bg-cream px-3.5 py-1">
                {item}
              </li>
            ))}
          </ul>
        </TextTile>

        <PatternTile
          style={houseVars(houses[1])}
          className="relative col-span-2 grid min-h-[260px] items-end justify-items-center px-4 pt-6 md:row-span-2"
        >
          <HeroChibis characters={characters} className="max-w-[420px]" />
        </PatternTile>
      </div>

      <HowItWorks />
      <HouseStrip />
      <ShareTeaser />
      <QuizInvite />

      <nav
        aria-label="สำรวจหน้าอื่นใน Pawsons"
        className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
      >
        {destinations.map((item) => (
          <LinkTile key={item.href} href={item.href} className={item.tone}>
            <span aria-hidden="true" className="grid min-h-16 place-items-center">
              {item.art}
            </span>
            <span className="grid gap-1">
              <span className="text-body font-bold">{item.title}</span>
              <span className="text-body-sm text-ink-muted">{item.desc}</span>
            </span>
          </LinkTile>
        ))}
      </nav>
    </div>
  );
}
