import { forwardRef } from "react";
import Image from "next/image";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { kitButton } from "@/components/kit/kit";
import { characters } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";
import { panel } from "./quiz-ui";

/** The screen before the first question. The heading takes focus on the way back. */
export const QuizStart = forwardRef<HTMLHeadingElement, { onStart: () => void }>(function QuizStart(
  { onStart },
  headingRef,
) {
  const { tr } = useT();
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
        {tr("เพื่อนตัวไหน", "Which friend")}
        <br />
        {tr("คล้ายคุณอยู่บ้างนะ?", "is a bit like you?")}
      </h1>
      {/* Two blocks, not a <br>: balancing works per block, so no word is left alone on a line. */}
      <p className="grid text-body">
        <span>
          {tr(`${QUIZ_QUESTIONS.length} คำถามสบาย ๆ`, `${QUIZ_QUESTIONS.length} easy questions`)}
        </span>
        <span className="text-balance">
          {tr(
            "เลือกสิ่งที่เป็นคุณ แล้วมาพบเพื่อนตัวน้อยกัน",
            "Pick what feels like you, then meet your little friend.",
          )}
        </span>
      </p>
      <button type="button" className={cn(kitButton(), "mt-2 min-w-56")} onClick={onStart}>
        {tr("เริ่มทำแบบทดสอบ", "Start the quiz")}
        <ArrowRightIcon size={20} weight="bold" aria-hidden />
      </button>
      <p className="text-caption text-ink-muted">
        {tr(
          "ใช้เวลาไม่นาน · ไม่เก็บคำตอบของคุณ",
          "Only takes a moment · Your answers are not kept",
        )}
      </p>
      <p className="mt-6 text-body-sm text-balance text-ink-muted">
        {tr(
          "แบบทดสอบเพื่อความสนุกและการผ่อนคลายใจ ไม่ใช่การประเมิน",
          "A quiz for fun and a calm mind, not an assessment.",
        )}
      </p>
    </section>
  );
});
