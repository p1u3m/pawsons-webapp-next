import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { characterHref, FriendFace } from "@/components/character-ui";
import { pageTitle } from "@/components/layout/page-layout";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { kitButton } from "@/components/kit/kit";
import { HouseTile, houseVars } from "@/components/tiles";
import { characters, houses, houseEmblemSrc, houseSigilSrc, houseText } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export const metadata = { title: "Four houses" };

export default async function Page() {
  const { lang, tr } = await getT();
  return (
    <div className="page-top grid gap-3 pb-16 md:gap-4 md:pb-20">
      <section className="wrap grid gap-8 pb-6 md:pb-10" aria-labelledby="houses-title">
        <header className="grid justify-items-center gap-2 text-center">
          <h1 id="houses-title" className={pageTitle}>
            {tr("บ้านไหนที่เป็นคุณ", "Which house is you?")}
          </h1>
          <p className="max-w-[48ch] text-body text-ink-muted">
            {tr("สี่บ้าน สี่แบบของความสบายใจ", "Four houses, four kinds of comfort.")}
          </p>
        </header>
        {/* Four buttons, two by two on a phone: each jumps down to its house's section. */}
        <nav aria-label={tr("ไปที่บ้าน", "Go to a house")}>
          <ul className="mx-auto grid max-w-[880px] grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {houses.map((house) => {
              const theme = HOUSE_THEMES[house.id];
              return (
                <li key={house.id} className="min-w-0">
                  {/* The same card as a friend on /characters: white, the sigil on the soft house tint. */}
                  <a
                    href={`#${house.id}`}
                    aria-label={tr(`เลื่อนไปที่บ้าน ${house.name}`, `Scroll to ${house.name}`)}
                    className="finch-press grid h-full grid-cols-[minmax(0,1fr)] content-start overflow-hidden rounded-(--finch-r-tile) bg-white text-ink shadow-(--finch-ledge-sm) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span
                      style={{ backgroundColor: theme.soft }}
                      className="grid aspect-[5/4] grid-cols-[minmax(0,1fr)] place-items-center"
                    >
                      <Image
                        src={houseSigilSrc(house)}
                        alt=""
                        width={176}
                        height={176}
                        className="size-[80%] object-contain"
                      />
                    </span>
                    <span className="grid p-3 text-center">
                      <span lang="en" className="text-body leading-tight font-bold md:text-lead">
                        {house.name}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </section>

      {houses.map((house) => {
        const members = characters.filter((c) => c.house.id === house.id);
        return (
          <HouseTile
            key={house.id}
            id={house.id}
            // The site's house theme, as on /characters: the panel colour with dark ink on it.
            style={
              {
                ...houseVars(house),
                "--band": HOUSE_THEMES[house.id].page,
                "--house-ink": "var(--color-ink)",
              } as CSSProperties
            }
            aria-labelledby={`house-${house.id}`}
            className="focus-ink scroll-mt-24 rounded-(--finch-r-card) shadow-(--finch-ledge-sm) [--focus-ring:var(--house-ink)]"
          >
            <div className="grid items-center gap-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
              <Image
                src={houseEmblemSrc(house)}
                alt=""
                width={700}
                height={1000}
                unoptimized
                className="mx-auto h-auto w-[150px] md:w-[min(100%,210px)]"
              />
              <div className="grid justify-items-start gap-3 text-(--house-ink)">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h2
                    id={`house-${house.id}`}
                    lang="en"
                    className="text-[clamp(30px,4vw,44px)] text-(--house-ink)"
                  >
                    {house.name}
                  </h2>
                  <span
                    lang="en"
                    className="rounded-full bg-cream px-3 py-1 text-caption font-semibold tracking-wider text-(--house-ink)"
                  >
                    {house.groupTitle}
                  </span>
                </div>
                <p className="text-lead">{houseText(house, lang).title}</p>
                <p lang="en" className="text-lead">
                  “{house.motto}”
                </p>
                <p className="max-w-[42ch] text-body">{houseText(house, lang).description}</p>
                {/* A solid button in the house's own colour: the one thing to do in this block. */}
                <Link
                  href={`/houses/${house.id}`}
                  style={{ "--finch-bar": HOUSE_THEMES[house.id].bar } as CSSProperties}
                  className={cn(kitButton(), "mt-1")}
                >
                  {tr("รู้จักบ้าน", "Meet")} <span lang="en">{house.name}</span>
                  <ArrowRightIcon size={18} weight="bold" aria-hidden="true" />
                </Link>
                <ul
                  aria-label={tr(`สมาชิกบ้าน ${house.name}`, `${house.name} members`)}
                  className="mt-2 grid w-full max-w-[360px] grid-cols-4 gap-2"
                >
                  {members.map((c) => (
                    <li key={c.type}>
                      <Link
                        href={characterHref(c)}
                        className="flex min-h-11 flex-col items-center gap-1 rounded-tile p-1 text-body-sm"
                      >
                        <FriendFace type={c.type} className="max-w-[76px]" />
                        <span lang="en">{c.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </HouseTile>
        );
      })}
    </div>
  );
}
