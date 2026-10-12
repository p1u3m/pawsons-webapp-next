"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

const SLOTS = 4;
const HOLD = 2.8;

const chibiSrc = (c: Character) => `/characters/reference/chibis/${c.type}.webp`;

/**
 * Four chibis in a row, one per house. Each round every slot swaps to the next
 * member of its house, so four rounds cycle through all 16 characters. This is
 * the one place that uses GSAP; under reduced motion the swap is a plain fade.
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
    const chars = root.querySelectorAll<HTMLElement>("[data-chibi]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (vars: gsap.TweenVars) => (still ? {} : vars);
    let alive = true;

    const ctx = gsap.context(() => {
      // Swap only once the next four are decoded, so no slot comes up empty.
      const next = () => {
        void loadRef.current(round + 1).then(() => {
          if (alive) setRound(round + 1);
        });
      };
      const tl = gsap.timeline({ delay: HOLD, onComplete: next });
      gsap.fromTo(
        chars,
        { opacity: 0, ...move({ yPercent: 40, scaleX: 1.15, scaleY: 0.6 }) },
        {
          opacity: 1,
          ...move({ yPercent: 0, scaleX: 1, scaleY: 1 }),
          duration: 0.7,
          ease: still ? "power1.out" : "back.out(2.2)",
          stagger: 0.09,
        },
      );
      tl.to(chars, {
        keyframes: [
          { ...move({ yPercent: -10, scaleY: 1.08, scaleX: 0.94 }), duration: 0.18, ease: "power2.out" },
          { opacity: 0, ...move({ yPercent: 6, scaleY: 0.6, scaleX: 1.1 }), duration: 0.3, ease: "power2.in" },
        ],
        stagger: 0.08,
      });
      const pause = () => tl.pause();
      const resume = () => tl.resume();
      root.addEventListener("mouseenter", pause);
      root.addEventListener("mouseleave", resume);
      return () => {
        root.removeEventListener("mouseenter", pause);
        root.removeEventListener("mouseleave", resume);
      };
    }, root);

    return () => {
      alive = false;
      ctx.revert();
    };
  }, [round]);

  const shown = Array.from({ length: SLOTS }, (_, s) => pick(round, s));

  return (
    <div
      ref={rootRef}
      className={cn("relative flex w-full items-end justify-center", className)}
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
  );
}
