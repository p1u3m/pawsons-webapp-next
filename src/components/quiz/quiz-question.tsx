import { forwardRef } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { kitButton, kitCheck } from "@/components/kit/kit";
import { useT } from "@/lib/i18n/client";
import type { QuizQuestion } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";
import { choice, idle, picked, questionHeading } from "./quiz-ui";

/** One question with its two options and the button to go on. */
export const QuizQuestionView = forwardRef<
  HTMLHeadingElement,
  {
    question: QuizQuestion;
    index: number;
    selected: number | undefined;
    last: boolean;
    busy: boolean;
    onSelect: (option: number) => void;
    onNext: () => void;
  }
>(function QuizQuestionView(
  { question, index, selected, last, busy, onSelect, onNext },
  headingRef,
) {
  const { lang, tr } = useT();
  const en = lang === "en";
  return (
    <div>
      <h1 ref={headingRef} tabIndex={-1} className={questionHeading}>
        {en ? question.textEn : question.text}
      </h1>
      <fieldset className="grid gap-3">
        <legend className="sr-only">
          {tr("เลือกคำตอบที่ตรงกับคุณ", "Choose the answer that fits you")}
        </legend>
        {question.options.map((option, i) => (
          <label key={option.label} className={cn(choice, selected === i ? picked : idle)}>
            <input
              type="radio"
              name={`question-${index}`}
              className={kitCheck}
              checked={selected === i}
              onChange={() => onSelect(i)}
            />
            <span>{en ? option.labelEn : option.label}</span>
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        className={cn(kitButton({ size: "lg" }), "mt-7 md:ml-auto md:flex md:w-auto")}
        disabled={selected === undefined || busy}
        onClick={onNext}
      >
        {last ? tr("ดูเพื่อนของคุณ", "Meet your friend") : tr("ข้อต่อไป", "Next")}
        <ArrowRightIcon size={20} weight="bold" aria-hidden />
      </button>
      <p className="mt-6 text-center text-caption text-ink-muted">
        {tr(
          "ไม่ต้องคิดมาก เลือกแบบที่รู้สึกเป็นคุณก็พอ",
          "No need to overthink it: pick what feels like you.",
        )}
      </p>
    </div>
  );
});
