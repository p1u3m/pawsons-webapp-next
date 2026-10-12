"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IconDisc, pillButton } from "@/components/pill-button";
import { calculateType, characters, questions } from "@/lib/data";
import { QUIZ_STEPS, SCENE_PROGRESS, VIBES, isVibe } from "@/lib/quiz-steps";
import { cn } from "@/lib/utils";

const panel = "rounded-card bg-cream p-6 shadow-ledge md:p-10";
const choice =
  "flex min-h-14 cursor-pointer items-center gap-4 rounded-card-sm border-2 px-5 py-3 text-lead text-ink";
const picked = "border-green bg-clover";
const idle = "border-line bg-paper hover:border-line-strong";
const question =
  "mt-6 mb-6 text-[clamp(24px,3.2vw,32px)] leading-[1.45] outline-none";

// Progress lives in this tab only (sessionStorage), so a back gesture or a
// look at another page does not lose the answers. Nothing leaves the browser.
const KEY = "pawsons-quiz";

type Saved = { started: boolean; step: number; answers: (number | undefined)[]; vibe: string | null };

function readSaved(): Saved | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const step = Number.isInteger(raw.step) && raw.step >= 0 && raw.step < QUIZ_STEPS.length ? raw.step : 0;
    const answers = Array.isArray(raw.answers)
      ? raw.answers.slice(0, questions.length).map((a: unknown) => (a === 0 || a === 1 ? a : undefined))
      : [];
    return { started: raw.started === true, step, answers, vibe: isVibe(raw.vibe) ? raw.vibe : null };
  } catch {
    return null;
  }
}

export default function Quiz() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [vibe, setVibe] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const startHeading = useRef<HTMLHeadingElement>(null);
  const wasStarted = useRef(false);

  // Restore after hydration, so the server and first client render agree.
  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setStarted(saved.started);
      setStep(saved.step);
      setAnswers(saved.answers);
      setVibe(saved.vibe);
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ started, step, answers, vibe }));
    } catch {}
  }, [restored, started, step, answers, vibe]);

  // Move focus to the heading when the step changes, and back to the start
  // heading when the person steps back out of the quiz.
  useEffect(() => {
    if (started) heading.current?.focus();
    else if (wasStarted.current) startHeading.current?.focus();
    wasStarted.current = started;
  }, [step, started]);

  const current = QUIZ_STEPS[step];

  function next() {
    if (leaving) return;
    if (current.kind === "question" && answers[current.questionIndex] === undefined) return;
    if (current.kind === "special-vibe" && !vibe) return;
    if (step < QUIZ_STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    const full = Array.from({ length: questions.length }, (_, i) => answers[i] ?? 0);
    const query = vibe ? `?vibe=${encodeURIComponent(vibe)}` : "";
    setLeaving(true);
    router.push(`/results/${calculateType(full).toLowerCase()}${query}`);
  }

  function back() {
    if (step > 0) setStep(step - 1);
    else setStarted(false);
  }

  if (!started) {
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
        <h1
          ref={startHeading}
          tabIndex={-1}
          className="text-[clamp(32px,4.2vw,44px)] outline-none"
        >
          เพื่อนตัวไหน
          <br />
          คล้ายคุณอยู่บ้างนะ?
        </h1>
        <p className="text-body">
          12 คำถามสบาย ๆ พร้อมเรื่องราวระหว่างทาง
          <br />
          เลือกสิ่งที่เป็นคุณ แล้วมาพบเพื่อนตัวน้อยกัน
        </p>
        <button
          type="button"
          className={pillButton()}
          onClick={() => {
            setStarted(true);
            setStep(0);
            setAnswers([]);
            setVibe(null);
          }}
        >
          เริ่มทำแบบทดสอบ
          <IconDisc>↗</IconDisc>
        </button>
        <p className="text-caption text-ink-muted">
          ใช้เวลาประมาณ 3 นาที · ไม่เก็บคำตอบของคุณ
        </p>
        <p className="mt-6 text-body-sm text-ink-muted">
          แบบทดสอบเพื่อความสนุกและการผ่อนคลายใจ ไม่ใช่การประเมิน
        </p>
      </section>
    );
  }

  const qIndex = current.kind === "question" ? current.questionIndex : -1;
  const filled =
    current.kind === "question"
      ? qIndex + 1
      : current.kind === "special-vibe"
        ? 12
        : (SCENE_PROGRESS[current.id] ?? 0);

  return (
    <section className={panel}>
      <div className="flex items-center justify-between gap-3 text-body-sm text-ink-muted">
        <button
          type="button"
          onClick={back}
          className="min-h-11 rounded-full bg-ink/5 px-4 text-body-sm font-medium text-ink hover:bg-ink/10"
        >
          ← ย้อนกลับ
        </button>
        {/* Not a live region: the focused heading already announces each step. */}
        <span>
          {current.kind === "question"
            ? `คำถามที่ ${qIndex + 1} / 12`
            : current.kind === "special-vibe"
              ? "คำถามพิเศษ"
              : "เรื่องราวระหว่างทาง"}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="ความคืบหน้าคำถาม"
        aria-valuemin={0}
        aria-valuemax={12}
        aria-valuenow={filled}
        className="mt-5 mb-4 flex gap-1.5"
      >
        {questions.map((_, i) => (
          <span
            key={i}
            className={cn("h-1.5 flex-1 rounded-full", i < filled ? "bg-green" : "bg-ink/10")}
          />
        ))}
      </div>

      {current.kind === "scene" && (
        <div className="grid justify-items-center gap-3 pt-2 text-center">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-[clamp(20px,3vw,25px)] leading-[1.6] font-semibold whitespace-pre-line outline-none"
          >
            {current.text}
          </h1>
          <p className="text-body-sm">{current.subtext}</p>
          <span className="my-2 grid size-[180px] place-items-center rounded-full bg-clover">
            <Image
              src={current.image}
              alt={current.imageAlt}
              width={170}
              height={170}
              preload
              className="size-[150px] object-contain"
            />
          </span>
          <button type="button" className={pillButton()} onClick={next} disabled={leaving}>
            {current.buttonText}
            <IconDisc>↗</IconDisc>
          </button>
        </div>
      )}

      {current.kind === "question" && (
        <div>
          <h1 ref={heading} tabIndex={-1} className={question}>
            {questions[qIndex].text}
          </h1>
          <fieldset className="grid gap-3">
            <legend className="sr-only">เลือกคำตอบที่ตรงกับคุณ</legend>
            {questions[qIndex].options.map((option, i) => (
              <label key={option} className={cn(choice, answers[qIndex] === i ? picked : idle)}>
                <input
                  type="radio"
                  name={`question-${qIndex}`}
                  className="size-5 shrink-0 accent-green"
                  checked={answers[qIndex] === i}
                  onChange={() =>
                    setAnswers((prev) => {
                      const copy = [...prev];
                      copy[qIndex] = i;
                      return copy;
                    })
                  }
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className={cn(pillButton(), "mt-7 ml-auto flex")}
            disabled={answers[qIndex] === undefined}
            onClick={next}
          >
            ข้อต่อไป
            <IconDisc>↗</IconDisc>
          </button>
          <p className="mt-6 text-center text-caption text-ink-muted">
            ไม่ต้องคิดมาก เลือกแบบที่รู้สึกเป็นคุณก็พอ
          </p>
        </div>
      )}

      {current.kind === "special-vibe" && (
        <div>
          <h1 ref={heading} tabIndex={-1} className={cn(question, "mb-2 text-center")}>
            {current.text}
          </h1>
          <p className="mb-6 text-center text-body">{current.subtext}</p>
          <div
            className="grid grid-cols-2 gap-3"
            role="group"
            aria-label="เลือกสิ่งที่ขาดไม่ได้ในที่พักใจ"
          >
            {VIBES.map((word) => (
              <button
                key={word}
                type="button"
                aria-pressed={vibe === word}
                onClick={() => setVibe(word)}
                className={cn(
                  "min-h-14 rounded-full border-2 px-4 text-lead text-ink",
                  vibe === word ? cn(picked, "font-semibold text-green-ink") : idle,
                )}
              >
                {word}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={cn(pillButton(), "mt-7 ml-auto flex")}
            disabled={!vibe}
            onClick={next}
          >
            ข้อต่อไป
            <IconDisc>↗</IconDisc>
          </button>
        </div>
      )}
    </section>
  );
}
