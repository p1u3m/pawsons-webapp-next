import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { CharacterTile } from "@/components/character-ui";
import { ChipLink } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { HouseTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc } from "@/lib/data";

export const metadata = { title: "Characters" };

export default function Page() {
  return (
    <div className="grid gap-3 pt-6 pb-16 md:gap-4 md:pt-10">
      <h1 className="sr-only">
        เพื่อนทั้ง {characters.length} ตัวในโลกของ Pawsons
      </h1>
      {houses.map((house) => (
        <HouseTile
          key={house.id}
          style={houseVars(house)}
          aria-labelledby={`house-${house.id}`}
          className="focus-ink [--focus-ring:var(--house-ink)]"
        >
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3 md:mb-6">
            <h2
              id={`house-${house.id}`}
              className="flex items-center gap-3 text-title text-(--house-ink)"
            >
              <Image
                src={houseSigilSrc(house)}
                alt=""
                width={48}
                height={48}
                className="size-10 shrink-0 object-contain"
              />
              <span lang="en">{house.name}</span>
            </h2>
            <ChipLink href={`/houses/${house.id}`}>
              รู้จักบ้านนี้
              <ArrowUpRightIcon size={14} aria-hidden="true" />
            </ChipLink>
          </header>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {characters
              .filter((c) => c.house.id === house.id)
              .map((c) => (
                <CharacterTile key={c.type} character={c} />
              ))}
          </div>
        </HouseTile>
      ))}
      <div className="wrap">
        <TextTile
          aria-labelledby="invite-title"
          className="justify-items-center text-center"
        >
          <h2 id="invite-title" className="text-heading">
            ทุกตัวตนมีเรื่องราวของตัวเอง
          </h2>
          <p className="max-w-[36ch] text-body">
            {characters.length} บุคลิก {houses.length} บ้าน
            และอีกหลายมุมเล็ก ๆ ที่อยากให้คุณรู้จัก
          </p>
          <Link href="/quiz" className={pillButton()}>
            ค้นหาเพื่อนของคุณ
          </Link>
        </TextTile>
      </div>
    </div>
  );
}
