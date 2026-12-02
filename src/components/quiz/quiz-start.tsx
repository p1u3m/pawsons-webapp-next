import { forwardRef } from "react";
import Image from "next/image";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { kitButton } from "@/components/kit/kit";
import { characters } from "@/lib/data";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";
import { panel } from "./quiz-ui";

/** The screen before the first question. The heading takes focus on the way back. */
export const QuizStart = forwardRef<HTMLHeadingElement, { onStart: () => void }>(function QuizStart(
  { onStart },
  headingRef,
) {
  return (
    <section className={cn(panel, "grid justify-items-center gap-4 text-center")}>
      <span className="grid size-[160px] place-items-center rounded-full bg-clover">
        <Image
          src={characters[5].image}
          alt=""
          width={155}
          height={155}
          preload
          className="size-[130px] object-contain"
        />
      </span>
      <h1 ref={headingRef} tabIndex={-1} className="text-[clamp(32px,4.2vw,44px)] outline-none">
        เพื่อนตัวไหน
        <br />
        คล้ายคุณอยู่บ้างนะ?
      </h1>
      {/* Two blocks, not a <br>: balancing works per block, so no word is left alone on a line. */}
      <p className="grid text-body">
        <span>{QUIZ_QUESTIONS.length} คำถามสบาย ๆ</span>
        <span className="text-balance">เลือกสิ่งที่เป็นคุณ แล้วมาพบเพื่อนตัวน้อยกัน</span>
      </p>
      <button type="button" className={cn(kitButton(), "mt-2 min-w-56")} onClick={onStart}>
        เริ่มทำแบบทดสอบ
        <ArrowRightIcon size={20} weight="bold" aria-hidden />
      </button>
      <p className="text-caption text-ink-muted">ใช้เวลาไม่นาน · ไม่เก็บคำตอบของคุณ</p>
      <p className="mt-6 text-body-sm text-balance text-ink-muted">
        แบบทดสอบเพื่อความสนุกและการผ่อนคลายใจ ไม่ใช่การประเมิน
      </p>
    </section>
  );
});
