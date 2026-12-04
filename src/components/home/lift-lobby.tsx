"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { kitButton } from "@/components/kit/kit";
import { characters, houses } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";
import { startQuizByLift } from "@/components/quiz/lift-arrival";

/** Lobby wall, the lift and the floor it stands on. */
const BAR = "#4a3b2a";
const BAR_DEEP = "#2c2319";
const AMBER = "#e0a52b";
const SKY = "#9fd6f5";
const CABIN = "#faf3e3";

/** How long the doors take to open, then how long the walk into the lift takes (ms). */
const OPEN_MS = 700;
const ENTER_MS = 650;

type Phase = "idle" | "opening" | "entering";

/** One floor per question, G first, spread over the dial from 160 to 20 degrees. */
function dialFloors(total: number) {
  return Array.from({ length: total + 1 }, (_, i) => {
    const deg = 160 - (i * 140) / total;
    const rad = (deg * Math.PI) / 180;
    return {
      label: i === 0 ? "G" : String(i),
      x: 120 + 94 * Math.cos(rad),
      y: 120 - 94 * Math.sin(rad),
    };
  });
}

/**
 * The lift: a semicircle floor dial is its arch, a teardrop needle points at G, and two doors
 * slide into the walls when `open`. Drawn in one SVG so the dial, the line above the doors and
 * the door seam meet exactly.
 */
function Lift({ open, className }: { open: boolean; className?: string }) {
  const clip = useId();
  const floors = dialFloors(QUIZ_QUESTIONS.length);
  const slide = (x: number) => ({
    transform: open ? `translateX(${x}px)` : "none",
    transition: `transform ${OPEN_MS}ms cubic-bezier(0.6, 0, 0.2, 1)`,
  });
  return (
    <svg viewBox="0 0 240 376" aria-hidden="true" className={cn("overflow-visible", className)}>
      <defs>
        <clipPath id={clip}>
          <rect x="0" y="120" width="240" height="252" />
        </clipPath>
      </defs>
      <path d="M0 376 V124 A120 120 0 0 1 240 124 V376 Z" fill="rgb(0 0 0 / 0.1)" />
      <path d="M0 372 V120 A120 120 0 0 1 240 120 V372 Z" fill={BAR} />

      {/* Inside the cabin: a warm wall and a brass handrail, seen when the doors open. */}
      <rect x="0" y="120" width="240" height="252" fill={CABIN} />
      <rect x="0" y="240" width="240" height="8" fill={AMBER} />
      <rect x="0" y="340" width="240" height="32" fill="#f2efe7" />

      <g clipPath={`url(#${clip})`}>
        <g style={slide(-120)}>
          <rect x="0" y="120" width="120" height="252" fill={BAR} />
          <rect
            x="16"
            y="150"
            width="92"
            height="202"
            rx="12"
            fill="none"
            stroke="rgb(255 255 255 / 0.1)"
            strokeWidth="2"
          />
          <rect x="119" y="120" width="1" height="252" fill={BAR_DEEP} />
          <rect x="108" y="232" width="4" height="44" rx="2" fill={AMBER} />
        </g>
        <g style={slide(120)}>
          <rect x="120" y="120" width="120" height="252" fill={BAR} />
          <rect
            x="132"
            y="150"
            width="92"
            height="202"
            rx="12"
            fill="none"
            stroke="rgb(255 255 255 / 0.1)"
            strokeWidth="2"
          />
          <rect x="120" y="120" width="1" height="252" fill={BAR_DEEP} />
          <rect x="128" y="232" width="4" height="44" rx="2" fill={AMBER} />
        </g>
      </g>

      <path d="M1.5 120 A118.5 118.5 0 0 1 238.5 120" fill="none" stroke={AMBER} strokeWidth="3" />
      <path
        d="M52 120 A68 68 0 0 1 188 120 Z"
        fill={SKY}
        stroke={AMBER}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g fontSize="17" fontWeight="800" textAnchor="middle" dominantBaseline="central">
        {floors.map((f, i) => (
          <text key={f.label} x={f.x} y={f.y} fill={i === 0 ? "#ffffff" : AMBER}>
            {f.label}
          </text>
        ))}
      </g>
      <rect x="0" y="117" width="240" height="6" fill={AMBER} />
      <path
        d="M120 112 A5 5 0 0 1 120 122 C104 122 80 120 66 119.5 A2.5 2.5 0 0 1 66 114.5 C80 114 104 112 120 112 Z"
        fill={AMBER}
        transform="rotate(20 120 117)"
      />
      <path d="M106 117 A14 14 0 0 1 134 117 Z" fill={AMBER} />
      <path d="M114.5 117 A5.5 5.5 0 0 1 125.5 117 Z" fill={BAR} />
    </svg>
  );
}

/**
 * The home page before the quiz: a lobby with a lift. "Take the quiz" opens the doors, walks into
 * the lift and arrives on the first question. It stays a plain link to /quiz, so a new tab, a
 * modified click or reduced motion simply goes there.
 */
export function LiftLobby() {
  const { tr } = useT();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  const total = QUIZ_QUESTIONS.length;

  useEffect(() => {
    router.prefetch("/quiz");
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, [router]);

  function ride(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    startQuizByLift();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (phase !== "idle") return;
    setPhase("opening");
    timers.current.push(
      window.setTimeout(() => setPhase("entering"), OPEN_MS),
      window.setTimeout(() => router.push("/quiz"), OPEN_MS + ENTER_MS),
    );
  }

  const moving = phase !== "idle";
  const fade = cn("transition-opacity duration-300", moving && "opacity-0");

  return (
    <section aria-labelledby="home-title" className="mx-auto grid w-full max-w-xl overflow-x-clip">
      <div className={cn("grid justify-items-center gap-1 px-2 text-center", fade)}>
        <h1
          id="home-title"
          className="text-[clamp(30px,5vw,44px)] leading-tight font-bold tracking-tight text-balance"
        >
          {tr("ห้องของคุณอยู่ชั้นไหน?", "Which floor is your room on?")}
        </h1>
        <p className="max-w-[34ch] text-body text-balance text-ink-muted md:text-lead">
          {tr(
            `ตอบ ${total} ข้อสั้น ๆ แล้วลิฟต์จะพาไปส่งถึงห้องของเพื่อนที่เป็นแบบเดียวกับคุณ`,
            `Answer ${total} short questions and the lift takes you to the room of the friend most like you.`,
          )}
        </p>
      </div>

      <div
        className="relative z-10 mt-5 flex justify-center"
        style={{
          transformOrigin: "50% 70%",
          transform: phase === "entering" ? "scale(4.5)" : "none",
          opacity: phase === "entering" ? 0 : 1,
          transition: `transform ${ENTER_MS}ms cubic-bezier(0.5, 0, 0.2, 1), opacity ${ENTER_MS}ms ease-in`,
        }}
      >
        {/* The rest of the lobby and the phone bar take about 490px: the lift gets what is left. */}
        <Lift open={moving} className="h-[clamp(200px,calc(100dvh-490px),376px)] w-auto" />
      </div>

      <div
        className={cn(
          "-mt-1 grid gap-1 rounded-(--finch-r-card) border-t-2 border-line bg-paper-soft px-6 pt-6 pb-4",
          fade,
        )}
      >
        <Link href="/quiz" onClick={ride} className={kitButton({ size: "lg" })}>
          {tr("เริ่มทำควิซ", "Take the quiz")}
        </Link>
        <Link
          href="/account"
          className="grid min-h-11 place-items-center text-body-sm font-bold text-ink"
        >
          {tr("มีบัญชีอยู่แล้ว? ล็อกอิน", "Have an account? Log in")}
        </Link>
        <p className="flex items-center justify-center gap-2.5 text-body-sm font-bold text-ink-muted">
          <span aria-hidden="true" className="flex">
            {houses.map((h, i) => (
              <span
                key={h.id}
                style={{ backgroundColor: HOUSE_THEMES[h.id].bar }}
                className={cn(
                  "size-3.5 rounded-full border-2 border-paper-soft",
                  i > 0 && "-ml-1.5",
                )}
              />
            ))}
          </span>
          {tr(
            `${characters.length} ห้องใน ${houses.length} บ้าน รอคุณอยู่`,
            `${characters.length} rooms in ${houses.length} houses`,
          )}
        </p>
      </div>
    </section>
  );
}
