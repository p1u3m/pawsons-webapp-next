import Link from "next/link";
import { HeroChibis } from "@/components/hero-chibis";
import {
  HouseStrip,
  HowItWorks,
  QuizInvite,
  ShareTeaser,
} from "@/components/home-sections";
import { pillButton, textLink } from "@/components/pill-button";
import { PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses } from "@/lib/data";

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
        </TextTile>

        <PatternTile
          style={houseVars(houses[1])}
          className="relative col-span-2 grid min-h-[260px] place-items-center overflow-hidden px-4 py-6 md:row-span-2"
        >
          <HeroChibis characters={characters} className="w-[104%] max-w-none" />
        </PatternTile>
      </div>

      <HowItWorks />
      <HouseStrip />
      <ShareTeaser />
      <QuizInvite />

    </div>
  );
}
