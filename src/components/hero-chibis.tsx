"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { roundButton } from "@/components/paper-ui";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

const SLOTS = 4;
const HOLD = 2.8;

const chibiSrc = (c: Character) =>
  `/characters/reference/chibis/${c.type}.webp`;

/**
 * Four chibis in a row, one per house. Each round every slot swaps to the next
 * member of its house, so four rounds cycle through all 16 characters. This is
 * the one place that uses GSAP. The swap can be paused with a button (and by
 * hovering with a mouse); under reduced motion one set stays still.
 */
export function HeroChibis({
  characters,
  className,
}: {
  characters: readonly Character[];
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const pendingRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const sync = () => {
    if (pausedRef.current || hoverRef.current) tlRef.current?.pause();
    else tlRef.current?.resume();
  };
  const rounds = Math.ceil(characters.length / SLOTS);
  const pick = (r: number, slot: number) =>
    characters[(slot * rounds + (r % rounds)) % characters.length];

  // Decoded images are kept so the browser cannot drop them before the swap.
  const cache = useRef(new Map<string, HTMLImageElement>());
  const load = (r: number) =>
    Promise.all(
      Array.from({ length: SLOTS }, (_, s) => {
        const src = chibiSrc(pick(r, s));
        let img = cache.current.get(src);
        if (!img) {
          img = new window.Image();
          img.src = src;
          cache.current.set(src, img);
        }
        return img.decode().catch(() => undefined);
      }),
    );
  const loadRef = useRef(load);
  loadRef.current = load;

  // Warm the next round while the current one is on screen.
  useEffect(() => {
    void loadRef.current(round + 1);
  }, [round]);

  // Layout effect: the new images get their hidden start state before paint.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    const chars = root.querySelectorAll<HTMLElement>("[data-chibi]");
    let alive = true;

    const ctx = gsap.context(() => {
      // Swap only once the next four are decoded, so no slot comes up empty.
      const next = () => {
        void loadRef.current(round + 1).then(() => {
          if (!alive) return;
          if (pausedRef.current) pendingRef.current = true;
          else setRound(round + 1);
        });
      };
      const tl = gsap.timeline({ delay: HOLD, onComplete: next });
      tlRef.current = tl;
      // The first four are already on screen from the server, so they do not
      // pop in again on hydration; later rounds enter with a small bounce.
      if (round > 0) {
        gsap.fromTo(
          chars,
          { opacity: 0, yPercent: 40, scaleX: 1.15, scaleY: 0.6 },
          {
            opacity: 1,
            yPercent: 0,
            scaleX: 1,
            scaleY: 1,
            duration: 0.7,
            ease: "back.out(2.2)",
            stagger: 0.09,
          },
        );
      }
      tl.to(chars, {
        keyframes: [
          {
            yPercent: -10,
            scaleY: 1.08,
            scaleX: 0.94,
            duration: 0.18,
            ease: "power2.out",
          },
          {
            opacity: 0,
            yPercent: 6,
            scaleY: 0.6,
            scaleX: 1.1,
            duration: 0.3,
            ease: "power2.in",
          },
        ],
        stagger: 0.08,
      });
      sync();
    }, root);

    // Hover pauses for mouse users only: a tap on a phone has no "leave".
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hoverRef.current = true;
      sync();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hoverRef.current = false;
      sync();
    };
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);

    return () => {
      alive = false;
      tlRef.current = null;
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      ctx.revert();
    };
    // sync reads refs only, so it is safe to leave out of the dependencies.
  }, [round]);

  function togglePause() {
    const now = !pausedRef.current;
    pausedRef.current = now;
    setPaused(now);
    sync();
    if (!now && pendingRef.current) {
      pendingRef.current = false;
      setRound((r) => r + 1);
    }
  }

  const shown = Array.from({ length: SLOTS }, (_, s) => pick(round, s));

  return (
    <>
      <div
        ref={rootRef}
        className={cn(
          "relative flex w-full items-end justify-center",
          className,
        )}
        role="img"
        aria-label={`Pawsons: ${shown.map((c) => c.name).join(", ")}`}
      >
        {shown.map((c, s) => (
          // The middle two stand in front and a little larger.
          <div
            key={s}
            className={cn(
              "relative -mx-[8%] flex-none",
              s === 1 ? "z-3 w-[41%]" : s === 2 ? "z-2 w-[41%]" : "z-1 w-[33%]",
            )}
          >
            {/* A plain img on purpose: the swap needs the decoded image in hand. */}
            <img
              data-chibi
              src={chibiSrc(c)}
              alt=""
              width={500}
              height={500}
              decoding="async"
              fetchPriority={round === 0 ? "high" : "auto"}
              className="block h-auto w-full origin-bottom will-change-[transform,opacity]"
            />
          </div>
        ))}
      </div>
      {!still && (
        <button
          type="button"
          onClick={togglePause}
          aria-label={paused ? "เล่นการสลับตัวละครต่อ" : "หยุดการสลับตัวละคร"}
          title={paused ? "เล่นการสลับตัวละครต่อ" : "หยุดการสลับตัวละคร"}
          className={cn(roundButton, "absolute top-3 right-3")}
        >
          {paused ? (
            <PlayIcon size={20} weight="fill" aria-hidden="true" />
          ) : (
            <PauseIcon size={20} weight="fill" aria-hidden="true" />
          )}
        </button>
      )}
    </>
  );
}
