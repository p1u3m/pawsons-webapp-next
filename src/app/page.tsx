import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { TextTile } from "@/components/tiles";

export default function Home() {
  return (
    <div className="wrap pt-6 pb-16 md:pt-10">
      <TextTile aria-labelledby="home-title">
        <h1
          id="home-title"
          className="text-[clamp(30px,8vw,38px)] leading-[1.1] tracking-[-0.025em] text-balance md:text-[clamp(44px,5vw,64px)]"
        >
          A little place
          <br />
          to be you.
        </h1>
        <p className="max-w-[34ch] text-body leading-[1.85] text-ink-soft text-pretty">
          กำลังสร้างหน้าแรกใหม่ ดูชุดชิ้นส่วนที่ใช้สร้างเว็บได้ที่หน้าตัวอย่าง
        </p>
        <Link href="/design" className={pillButton()}>
          ดูหน้าตัวอย่าง
        </Link>
      </TextTile>
    </div>
  );
}
