import Image from "next/image";
import Link from "next/link";
import { Chibi } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { kitButton, themeVars } from "@/components/kit/kit";
import { scrollRow } from "@/components/layout/page-layout";
import {
  characters,
  characterText,
  houseEmblemSrc,
  houses,
  houseText,
  type House,
} from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

const chip =
  "finch-press inline-flex min-h-11 shrink-0 items-center rounded-full bg-white/80 px-4 text-body-sm font-bold whitespace-nowrap text-ink shadow-(--finch-ledge-sm) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** All four houses one under another. The chips on top jump to a house. */
export async function CharacterGrid() {
  const { tr } = await getT();
  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5">
      <nav className={scrollRow} aria-label={tr("ไปที่บ้าน", "Go to a house")}>
        {houses.map((h) => (
          <a key={h.id} href={`#house-${h.id}`} lang="en" className={chip}>
            <span
              aria-hidden
              style={{ backgroundColor: HOUSE_THEMES[h.id].bar }}
              className="mr-2 size-2.5 rounded-full"
            />
            {h.name}
          </a>
        ))}
      </nav>
      <div className="grid grid-cols-1 gap-6 md:gap-8">
        {houses.map((house, i) => (
          <HousePanel key={house.id} house={house} first={i === 0} />
        ))}
      </div>
    </div>
  );
}

/** One house: its emblem and words, its four friends, and the way to its own page. */
async function HousePanel({ house, first }: { house: House; first: boolean }) {
  const { lang, tr } = await getT();
  const text = houseText(house, lang);
  const theme = HOUSE_THEMES[house.id];
  const friends = characters.filter((c) => c.house.id === house.id);
  const titleId = `house-${house.id}-title`;
  return (
    <section
      id={`house-${house.id}`}
      aria-labelledby={titleId}
      style={{ ...themeVars(house.id), backgroundColor: theme.page }}
      className="grid scroll-mt-24 gap-4 rounded-(--finch-r-card) p-3 pt-5 shadow-(--finch-ledge-sm) md:gap-6 md:p-6"
    >
      <div className="flex items-center gap-4 px-2 md:px-0">
        <Image
          src={houseEmblemSrc(house)}
          width={700}
          height={1000}
          alt=""
          priority={first}
          className="h-auto w-16 shrink-0 md:w-24"
        />
        <div className="grid min-w-0 gap-1">
          <p lang="en" className="text-caption font-bold tracking-wide text-ink uppercase">
            {house.name}
          </p>
          <h2
            id={titleId}
            className="text-lead leading-tight font-bold text-balance text-ink md:text-title"
          >
            {text.title}
          </h2>
          <p className="text-body-sm text-ink">{text.description}</p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {friends.map((c) => (
          <li key={c.type} className="min-w-0">
            <Link
              href={`/characters/${c.type.toLowerCase()}`}
              className="finch-press grid h-full grid-cols-[minmax(0,1fr)] content-start overflow-hidden rounded-(--finch-r-tile) bg-white text-ink shadow-(--finch-ledge-sm) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {/* The friend fills about four fifths of a 5:4 frame: big enough to read, never cut. */}
              <span
                style={{ backgroundColor: theme.soft }}
                className="grid aspect-[5/4] grid-cols-[minmax(0,1fr)] place-items-center"
              >
                <Chibi type={c.type} size={160} priority={first} className="size-[80%]" />
              </span>
              <span className="grid gap-1 p-3">
                <span className="flex items-center justify-between gap-2">
                  <span lang="en" className="truncate text-lead leading-tight font-bold">
                    {c.name}
                  </span>
                  <span
                    lang="en"
                    style={{ backgroundColor: theme.bar }}
                    className="shrink-0 rounded-full px-2.5 py-0.5 text-caption font-bold text-white"
                  >
                    {c.type}
                  </span>
                </span>
                <span className="text-caption text-ink-muted">
                  {characterText(c, lang).tagline}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href={`/houses/${house.id}`}
        className={cn(kitButton(), "w-full md:w-auto md:min-w-64 md:justify-self-center")}
      >
        {tr("ไปบ้านนี้", "Visit this house")}
        <span className="sr-only"> ({house.name})</span>
      </Link>
    </section>
  );
}
