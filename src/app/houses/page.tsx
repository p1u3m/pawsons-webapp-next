import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { characterHref, FriendFace } from "@/components/character-ui";
import { ChipLink } from "@/components/paper-ui";
import { HouseTile, houseTint, houseVars } from "@/components/tiles";
import { cn } from "@/lib/utils";
import { characters, houses, houseSigilSrc } from "@/lib/data";

export const metadata = { title: "Four houses" };

export default function Page() {
  return (
    <div className="grid gap-3 pt-6 pb-16 md:gap-4 md:pt-10">
      <section
        className="wrap grid gap-5 py-4 text-center md:py-8"
        aria-labelledby="houses-title"
      >
        <h1
          id="houses-title"
          className="text-heading md:text-[clamp(40px,4vw,56px)]"
        >
          บ้านไหนที่เป็นคุณ
        </h1>
        <nav
          aria-label="เลือกบ้าน"
          className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-4"
        >
          {houses.map((house) => (
            <Link
              key={house.id}
              href={`#${house.id}`}
              className="group mx-auto flex min-h-11 flex-col items-center gap-3 text-ink"
            >
              <span
                data-sigil-circle
                className={cn(
                  "grid size-24 place-items-center rounded-full press-card [--depth:3px]",
                  houseTint[house.id],
                )}
              >
                <Image
                  src={houseSigilSrc(house)}
                  alt=""
                  width={64}
                  height={64}
                  className="h-auto w-14"
                />
              </span>
              <span lang="en" className="text-body font-bold">
                {house.name}
              </span>
            </Link>
          ))}
        </nav>
      </section>

      {houses.map((house) => {
        const members = characters.filter((c) => c.house.id === house.id);
        return (
          <HouseTile
            key={house.id}
            id={house.id}
            style={houseVars(house)}
            aria-labelledby={`house-${house.id}`}
            className="focus-ink scroll-mt-24 [--focus-ring:var(--house-ink)]"
          >
            <div className="grid items-center gap-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={300}
                height={300}
                className="mx-auto h-auto w-[160px] md:w-[min(100%,240px)]"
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
                <p className="text-lead">{house.thai}</p>
                <p lang="en" className="text-lead">
                  “{house.motto}”
                </p>
                <p className="max-w-[42ch] text-body">{house.description}</p>
                <ChipLink href={`/houses/${house.id}`}>
                  รู้จักบ้าน {house.name}
                  <ArrowUpRightIcon size={16} aria-hidden="true" />
                </ChipLink>
                <ul
                  aria-label={`สมาชิกบ้าน ${house.name}`}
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
