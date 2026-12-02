import Link from "next/link";
import { CaretDownIcon, ShareNetworkIcon } from "@phosphor-icons/react";
import { characterHref } from "@/components/character-ui";
import { Chibi } from "@/components/finch/finch-ui";
import { themeVars } from "@/components/kit/kit";
import { feetShadow } from "@/lib/chibi-feet";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

/**
 * A flat cartoon cloud: a long base with round ends, one big dome and a smaller one beside it.
 * `far` clouds are see-through and sit behind the near ones, so the sky has depth.
 */
function Cloud({ className, far }: { className?: string; far?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 60"
      aria-hidden
      className={cn("cloud-drift absolute", far && "[animation-duration:14s]", className)}
    >
      <g fill="#ffffff" fillOpacity={far ? 0.45 : 1}>
        <path d="M15 58a11 11 0 0 1 0-22h7.6a24 24 0 0 1 46.6-6.2A16 16 0 0 1 97.4 36H105a11 11 0 0 1 0 22Z" />
      </g>
    </svg>
  );
}

/** A round corner button over the sky (share). */
const cornerButton =
  "finch-fab grid size-12 place-items-center rounded-full bg-white/90 text-ink shadow-(--finch-ledge-sm) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * The room a visitor gets once they have a quiz result: their character idles in the middle of a
 * meadow (sky with clouds above, grass below) that fills the screen and says a line for the time
 * of day. Tapping the character opens its page; sharing and retaking wait in the corner, and a
 * hint below leads down to today's section.
 */
export function CharacterRoom({
  character: c,
  greeting,
  decor,
}: {
  character: Character;
  greeting: string;
  /** Things standing on the meadow around the character (bought items). */
  decor?: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby="room-title"
      style={themeVars(c.house.id)}
      className={cn(
        // Break out of the shell's top padding so the sky reaches the top edge.
        "meadow relative -mt-16 grid min-h-dvh justify-items-center overflow-hidden px-4 text-center md:-mt-24",
        "pt-20 pb-[calc(92px+env(safe-area-inset-bottom))] md:pt-32 md:pb-10",
      )}
    >
      <Cloud far className="top-[3%] left-[18%] w-40 [animation-delay:-2s] md:left-[28%] md:w-56" />
      <Cloud far className="top-[21%] -left-10 w-44 [animation-delay:-9s] md:left-[2%] md:w-60" />
      <Cloud className="top-[11%] -left-4 w-28 md:left-[8%] md:w-40" />
      <Cloud className="top-[6%] -right-6 w-36 [animation-delay:-4s] md:right-[10%] md:w-48" />
      <Cloud className="top-[30%] right-[6%] w-20 opacity-90 [animation-delay:-7s] md:right-[24%] md:w-28" />

      {decor}

      <div className="absolute top-4 right-4 z-10 flex gap-2 md:top-6 md:right-6">
        <Link
          href={`/share/${c.type.toLowerCase()}`}
          aria-label="แชร์ผล"
          title="แชร์ผล"
          className={cornerButton}
        >
          <ShareNetworkIcon size={22} weight="bold" aria-hidden />
        </Link>
      </div>

      {/* The character's middle is the screen's middle: the bubble floats above its head and its
          nameplate sits on the grass below its feet. */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <p className="absolute bottom-full left-1/2 mb-3 w-max max-w-[min(16rem,80vw)] -translate-x-1/2 rounded-3xl bg-white px-5 py-3 text-center text-body font-semibold text-balance text-ink shadow-[0_3px_0_rgb(0_0_0/0.08)] after:absolute after:-bottom-2 after:left-1/2 after:size-4 after:-translate-x-1/2 after:rotate-45 after:rounded-sm after:bg-white">
          {greeting}
        </p>
        <Link
          href={characterHref(c)}
          aria-label={`ไปหน้าของ ${c.name}`}
          className="group relative block aspect-square w-[min(60vw,280px)] rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:w-[300px]"
        >
          {/* The ground shadow sits right under this character's feet (see src/lib/chibi-feet.ts). */}
          <span
            aria-hidden
            style={feetShadow(c.type)}
            className="absolute h-[7%] -translate-x-1/2 rounded-[50%] bg-black/20 blur-[2px]"
          />
          <Chibi
            type={c.type}
            size={300}
            priority
            className="relative h-full w-full group-active:scale-95"
          />
        </Link>
        <header className="absolute top-full left-1/2 mt-1 grid w-max max-w-[min(20rem,88vw)] -translate-x-1/2 justify-items-center gap-0.5 rounded-2xl bg-white/85 px-4 py-2 shadow-[0_2px_0_rgb(0_0_0/0.06)]">
          <h1
            id="room-title"
            className="flex items-center gap-2 text-title leading-tight font-bold"
          >
            <span lang="en">{c.name}</span>
            <span className="translate-y-0.5 rounded-full bg-(--finch-bar) px-2 pt-px pb-[3px] text-caption font-bold text-white">
              {c.type}
            </span>
          </h1>
          <p className="text-body-sm text-ink-soft">{c.tagline}</p>
        </header>
      </div>

      <a
        href="#today"
        className="relative mt-3 inline-flex self-end min-h-11 items-center gap-1.5 rounded-full bg-white/70 px-4 text-body-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        เลื่อนดูวันนี้
        <CaretDownIcon size={16} weight="bold" aria-hidden />
      </a>
    </section>
  );
}
