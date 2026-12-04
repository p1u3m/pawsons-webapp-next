"use client";

import { useEffect, useState } from "react";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";

// Progress lives in this tab only (sessionStorage), so a back gesture or a
// look at another page does not lose the answers. Nothing leaves the browser.
export const QUIZ_PROGRESS_KEY = "pawsons-quiz";

export type Answers = (number | undefined)[];
type Saved = { started: boolean; step: number; answers: Answers };

function readSaved(): Saved | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(QUIZ_PROGRESS_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const total = QUIZ_QUESTIONS.length;
    const step = Number.isInteger(raw.step) && raw.step >= 0 && raw.step < total ? raw.step : 0;
    const answers: Answers = Array.isArray(raw.answers)
      ? raw.answers.slice(0, total).map((a: unknown) => (a === 0 || a === 1 ? a : undefined))
      : [];
    return { started: raw.started === true, step, answers };
  } catch {
    return null;
  }
}

/**
 * Where the person is in the quiz and what they answered. Restored after
 * hydration, so the server and the first client render agree.
 */
export function useQuizProgress() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>([]);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setStarted(saved.started);
      setStep(saved.step);
      setAnswers(saved.answers);
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify({ started, step, answers }));
    } catch {}
  }, [restored, started, step, answers]);

  return {
    /** False until this tab's saved progress has been read. */
    restored,
    started,
    step,
    answers,
    begin() {
      setStarted(true);
      setStep(0);
      setAnswers([]);
    },
    leave: () => setStarted(false),
    goTo: setStep,
    answer(index: number, option: number) {
      setAnswers((prev) => {
        const copy = [...prev];
        copy[index] = option;
        return copy;
      });
    },
  };
}
