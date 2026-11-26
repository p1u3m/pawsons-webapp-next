import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Chibi,
  FinchCard,
  FinchLinkCard,
  FinchSectionTitle,
  HousePill,
} from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { characters, getCharacter, houseEmblemSrc } from "@/lib/data";
import { getCharacterDetail } from "@/lib/details";
import { relationLabels, relations, type RelationKind } from "@/lib/character-relations";
import { FINCH_BASE } from "../../paths";

export const dynamicParams = false;

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type }));
}

export default async function FinchCharacter({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const c = getCharacter(type);
  if (!c) notFound();
  const detail = getCharacterDetail(c.type);
  const t = HOUSE_THEMES[c.house.id];
  const rel = relations[c.type];

  return (
    <>
      <section
        style={{ backgroundColor: t.soft }}
        className="grid justify-items-center gap-2 rounded-(--finch-r-card) px-5 py-6 text-center text-ink shadow-(--finch-ledge)"
      >
        <Chibi type={c.type} size={180} priority />
        <h1 className="text-heading font-bold">{c.name}</h1>
        <p className="text-body-sm text-ink/70">{detail.name_th}</p>
        <div className="flex gap-2">
          <HousePill house={c.house.id}>{c.type}</HousePill>
          <HousePill house={c.house.id}>{c.house.name}</HousePill>
        </div>
      </section>

      <FinchCard className="grid gap-3">
        <p className="text-lead font-bold">“{detail.tagline_th}”</p>
        <p className="text-body-sm">{detail.desc}</p>
      </FinchCard>

      <FinchSectionTitle>เพื่อนที่ควรรู้จัก</FinchSectionTitle>
      <ul className="grid gap-3">
        {(Object.keys(relationLabels) as RelationKind[]).map((kind) => {
          const other = getCharacter(rel[kind].type)!;
          return (
            <li key={kind}>
              <FinchLinkCard
                href={`${FINCH_BASE}/characters/${other.type}`}
                className="flex items-center gap-3 p-3"
              >
                <Chibi type={other.type} size={56} className="shrink-0" />
                <span className="grid">
                  <span className="text-caption text-ink/70">{relationLabels[kind].title}</span>
                  <span className="text-body font-bold">{other.name}</span>
                </span>
              </FinchLinkCard>
            </li>
          );
        })}
      </ul>

      <FinchLinkCard
        href={`${FINCH_BASE}/houses/${c.house.id}`}
        style={{ backgroundColor: t.soft }}
        className="flex items-center gap-3 p-4"
      >
        <Image src={houseEmblemSrc(c.house)} width={42} height={60} alt="" />
        <span className="text-body font-bold">บ้าน {c.house.name}</span>
      </FinchLinkCard>
    </>
  );
}
