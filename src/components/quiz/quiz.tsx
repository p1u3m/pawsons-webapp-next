"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QUIZ_QUESTIONS, scoreQuiz } from "@/lib/quiz-config";
import { saveQuizResult } from "@/lib/quiz-result";
import { useCollect } from "@/components/collect/collect-provider";
import { QuizProgress } from "./quiz-progress";
import { QuizQuestionView } from "./quiz-question";
import { QuizStart } from "./quiz-start";
import { cn } from "@/lib/utils";
import { takeLiftArrival } from "./lift-arrival";
import { panel } from "./quiz-ui";
import { useQuizProgress } from "./use-quiz-progress";

/** The quiz: a start screen, then one question at a time, then the result page. */
export default function Quiz() {
  const router = useRouter();
  const { record } = useCollect();
  const progress = useQuizProgress();
  const { started, step, answers } = progress;
  const [leaving, setLeaving] = useState(false);
  // Came up in the home page's lift: the first question steps out of it.
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    // Only ever switch it on: the note is read once, and a second run finds it gone.
    if (takeLiftArrival()) setArrived(true);
  }, []);
  const heading = useRef<HTMLHeadingElement>(null);
  const startHeading = useRef<HTMLHeadingElement>(null);
  const wasStarted = useRef(false);
  const total = QUIZ_QUESTIONS.length;

  // Move focus to the heading when the question changes, and back to the start
  // heading when the person steps back out of the quiz.
  useEffect(() => {
    if (started) heading.current?.focus();
    else if (wasStarted.current) startHeading.current?.focus();
    wasStarted.current = started;
  }, [step, started]);

  async function next() {
    if (leaving || answers[step] === undefined) return;
    if (step < total - 1) {
      progress.goTo(step + 1);
      return;
    }
    const full = Array.from({ length: total }, (_, i) => answers[i] ?? 0);
    setLeaving(true);
    const type = scoreQuiz(full);
    saveQuizResult(type);
    await record("quiz_result", { characterType: type });
    router.push(`/results/${type.toLowerCase()}`);
  }

  function back() {
    if (step > 0) progress.goTo(step - 1);
    else progress.leave();
  }

  // Until this tab's progress is read, keep the start screen's place without showing it, so a
  // visitor the lift brought here (or who comes back mid-quiz) does not see it flash.
  if (!progress.restored)
    return (
      <div className="invisible">
        <QuizStart ref={startHeading} onStart={progress.begin} />
      </div>
    );
  if (!started) return <QuizStart ref={startHeading} onStart={progress.begin} />;

  return (
    <section className={cn(panel, arrived && "lift-arrive")}>
      <QuizProgress step={step} total={total} onBack={back} />
      <QuizQuestionView
        ref={heading}
        question={QUIZ_QUESTIONS[step]}
        index={step}
        selected={answers[step]}
        last={step === total - 1}
        busy={leaving}
        onSelect={(option) => progress.answer(step, option)}
        onNext={next}
      />
    </section>
  );
}
