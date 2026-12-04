"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { kitButton } from "@/components/kit/kit";
import { houseSigilSrc, houses } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { startQuizByLift } from "@/components/quiz/lift-arrival";

/** The lift's frame, doors, brass and the dial window behind the house badges. */
const FRAME = "#2c2319";
const DOOR = "#4a3b2a";
const BRASS = "#e0a52b";
const DIAL = "#e8f8ff";
const CABIN = "#faf3e3";

/** How long the doors take to open, then how long the walk into the lift takes (ms). */
const OPEN_MS = 700;
const ENTER_MS = 650;

type Phase = "idle" | "opening" | "entering";

/** The four house badges sit on one arc around the dial's centre (200, 200), mirrored left to right. */
const BADGES = [144, 108, 72, 36].map((deg, i) => {
  const rad = (deg * Math.PI) / 180;
  return { house: houses[i], x: 200 + 118 * Math.cos(rad), y: 200 - 118 * Math.sin(rad) };
});

/**
 * The lift: a frame of even thickness around an arched opening. The top half of the opening is the
 * dial (the four house sigils and a needle on a half-round hub), a brass line runs across where the
 * arch begins, and two doors below slide into the walls when `open`.
 */
function Lift({ open, className }: { open: boolean; className?: string }) {
  const id = useId();
  const slide = (x: number) => ({
    transform: open ? `translateX(${x}px)` : "none",
    transition: `transform ${OPEN_MS}ms cubic-bezier(0.6, 0, 0.2, 1)`,
  });
  return (
    <svg viewBox="0 0 400 636" aria-hidden="true" className={cn("overflow-visible", className)}>
      <defs>
        <clipPath id={`${id}-doors`}>
          <rect x="32" y="204" width="336" height="388" />
        </clipPath>
        {BADGES.map((b) => (
          <clipPath key={b.house.id} id={`${id}-${b.house.id}`}>
            <circle cx={b.x} cy={b.y} r="24" />
          </clipPath>
        ))}
      </defs>

      <path
        d="M0 624 V212 A200 200 0 0 1 400 212 V624 A12 12 0 0 1 388 636 H12 A12 12 0 0 1 0 624 Z"
        fill="rgb(0 0 0 / 0.12)"
      />
      <path
        d="M0 612 V200 A200 200 0 0 1 400 200 V612 A12 12 0 0 1 388 624 H12 A12 12 0 0 1 0 612 Z"
        fill={FRAME}
      />
      <path d="M32 200 A168 168 0 0 1 368 200 Z" fill={DIAL} />

      {BADGES.map((b) => (
        <g key={b.house.id}>
          <circle cx={b.x} cy={b.y} r="24" fill={HOUSE_THEMES[b.house.id].soft} />
          <image
            href={houseSigilSrc(b.house)}
            x={b.x - 35}
            y={b.y - 35}
            width="70"
            height="70"
            clipPath={`url(#${id}-${b.house.id})`}
          />
        </g>
      ))}

      <rect
        x="200"
        y="193"
        width="74"
        height="6"
        rx="3"
        fill={BRASS}
        transform="rotate(-126 200 196)"
      />
      <path d="M180 196 A20 20 0 0 1 220 196 Z" fill={BRASS} />
      <rect x="0" y="196" width="400" height="8" fill={BRASS} />

      {/* Inside the cabin: a warm wall and a brass handrail, seen when the doors open. */}
      <rect x="32" y="204" width="336" height="388" fill={CABIN} />
      <rect x="32" y="396" width="336" height="8" fill={BRASS} />
      <g clipPath={`url(#${id}-doors)`}>
        <g style={slide(-168)}>
          <rect x="32" y="204" width="168" height="388" fill={DOOR} />
          <rect x="198" y="204" width="2" height="388" fill={FRAME} />
        </g>
        <g style={slide(168)}>
          <rect x="200" y="204" width="168" height="388" fill={DOOR} />
          <rect x="200" y="204" width="2" height="388" fill={FRAME} />
        </g>
      </g>
    </svg>
  );
}

/**
 * The home page before the quiz: the logo, one line, a lift and the quiz button on the floor in
 * front of it. "Take the quiz" opens the doors, walks into the lift and arrives on the first
 * question. It stays a plain link to /quiz, so a new tab, a modified click or reduced motion simply
 * goes there.
 */
export function LiftLobby() {
  const { tr } = useT();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);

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
    <section aria-labelledby="home-title" className="grid w-full overflow-x-clip">
      <div className={cn("wrap grid justify-items-center gap-3 text-center md:gap-4", fade)}>
        <Image
          src="/logos/Logo_main.svg"
          alt="Pawsons"
          width={1036}
          height={215}
          priority
          className="h-8 w-auto md:h-11"
        />
        <h1
          id="home-title"
          className="text-[clamp(30px,4.4vw,52px)] leading-tight font-bold tracking-tight text-balance"
        >
          {tr("เพื่อนของคุณกำลังรออยู่", "Your friend is waiting")}
        </h1>
      </div>

      <div
        className="relative z-10 mt-5 flex justify-center md:mt-8"
        style={{
          transformOrigin: "50% 70%",
          transform: phase === "entering" ? "scale(4.5)" : "none",
          opacity: phase === "entering" ? 0 : 1,
          transition: `transform ${ENTER_MS}ms cubic-bezier(0.5, 0, 0.2, 1), opacity ${ENTER_MS}ms ease-in`,
        }}
      >
        {/* The rest of the lobby (and the phone bar) take about 400px, 380px from md: the lift
            gets what is left. */}
        <Lift
          open={moving}
          className="h-[clamp(240px,calc(100dvh-400px),600px)] w-auto md:h-[clamp(340px,calc(100dvh-380px),680px)]"
        />
      </div>

      {/* The floor the lift stands on, fading into the page. */}
      <div
        className={cn(
          "-mt-3 grid justify-items-center bg-linear-to-b from-[#ecdcbc] via-[#ecdcbc]/45 to-transparent px-5 pt-7 pb-4 md:pt-10 md:pb-12",
          fade,
        )}
      >
        <Link
          href="/quiz"
          onClick={ride}
          className={cn(
            kitButton({ tone: "quiz", size: "lg" }),
            "max-w-sm font-extrabold md:min-h-16 md:w-auto md:max-w-none md:min-w-72 md:px-12 md:text-title",
          )}
        >
          {tr("เริ่มทำควิซ", "Take the quiz")}
        </Link>
      </div>
    </section>
  );
}
