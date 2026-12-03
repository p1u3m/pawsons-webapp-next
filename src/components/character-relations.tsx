import Image from "next/image";
import Link from "next/link";
import { characterHref } from "@/components/character-ui";
import { SectionTitle } from "@/components/paper-ui";
import { houseVars } from "@/components/tiles";
import { relationLabels, relations, type RelationKind } from "@/lib/character-relations";
import { getCharacter } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

const kinds: RelationKind[] = ["pair", "enemy", "blindspot"];

/** Friends from the other houses: the best pair, the playful opposite and the blind-spot friend. */
export async function CharacterRelations({ name, type }: { name: string; type: string }) {
  const entry = relations[type];
  if (!entry) return null;
  const { tr } = await getT();
  return (
    <section aria-labelledby="relations-title" className="grid gap-6 pb-12 md:gap-8 md:pb-16">
      <SectionTitle id="relations-title">
        {tr(`${name} กับเพื่อนต่างบ้าน`, `${name} and friends from other houses`)}
      </SectionTitle>
      <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
        {kinds.map((kind) => {
          const other = getCharacter(entry[kind].type);
          if (!other) return null;
          const label = relationLabels[kind];
          return (
            <li key={kind} className="min-w-0">
              <Link
                href={characterHref(other)}
                style={houseVars(other.house)}
                className="grid h-full grid-cols-[96px_1fr] content-start gap-3 rounded-card-sm bg-cream p-3 text-ink press-card [--depth:3px] md:grid-cols-1"
              >
                <strong className="col-span-full px-1 pt-0.5 text-title text-(--house-ink)">
                  {tr(label.title, label.titleEn)}
                </strong>
                <span className="relative block aspect-square overflow-hidden rounded-tile bg-(--band) md:aspect-[4/3]">
                  <Image
                    src={other.image}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 96px, 240px"
                    className="object-contain p-[10%]"
                  />
                </span>
                <span className="grid content-start gap-1.5 md:px-1.5 md:pb-1.5">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lead font-bold">
                    <span lang="en">{other.name}</span>
                    <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 text-caption text-(--house-ink)">
                      {other.type}
                    </span>
                  </span>
                  <span className="text-body-sm text-ink-soft">
                    {tr(entry[kind].why, entry[kind].whyEn)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
