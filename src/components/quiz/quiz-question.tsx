import { forwardRef } from "react";
import { IconDisc, pillButton } from "@/components/pill-button";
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
  return (
    <div>
      <h1 ref={headingRef} tabIndex={-1} className={questionHeading}>
        {question.text}
      </h1>
      <fieldset className="grid gap-3">
        <legend className="sr-only">เลือกคำตอบที่ตรงกับคุณ</legend>
        {question.options.map((option, i) => (
          <label
            key={option.label}
            className={cn(choice, selected === i ? picked : idle)}
          >
            <input
              type="radio"
              name={`question-${index}`}
              className="size-5 shrink-0 accent-green"
              checked={selected === i}
              onChange={() => onSelect(i)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        className={cn(pillButton(), "mt-7 ml-auto flex")}
        disabled={selected === undefined || busy}
        onClick={onNext}
      >
        {last ? "ดูเพื่อนของคุณ" : "ข้อต่อไป"}
        <IconDisc>↗</IconDisc>
      </button>
      <p className="mt-6 text-center text-caption text-ink-muted">
        ไม่ต้องคิดมาก เลือกแบบที่รู้สึกเป็นคุณก็พอ
      </p>
    </div>
  );
});
