import Image from "next/image";
import { notFound } from "next/navigation";
import { Chibi, FinchCard, FinchLinkCard, FinchSectionTitle } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { characters, houseEmblemSrc, houses } from "@/lib/data";
import { FINCH_BASE } from "../../paths";

export const dynamicParams = false;

export function generateStaticParams() {
  return houses.map((h) => ({ house: h.id }));
}

export default async function FinchHouse({ params }: { params: Promise<{ house: string }> }) {
  const { house } = await params;
  const h = houses.find((x) => x.id === house);
  if (!h) notFound();
  const t = HOUSE_THEMES[h.id];
  const members = characters.filter((c) => c.house.id === h.id);

  return (
    <>
      <section
        style={{ backgroundColor: t.soft }}
        className="grid justify-items-center gap-2 rounded-(--finch-r-card) px-5 py-6 text-center text-ink shadow-(--finch-ledge)"
      >
        <Image src={houseEmblemSrc(h)} width={126} height={180} alt="" priority />
        <h1 className="text-heading font-bold">{h.name}</h1>
        <p className="text-body-sm text-ink/70">{h.thai}</p>
      </section>

      <FinchCard>
        <p className="text-body">{h.description}</p>
      </FinchCard>

      <FinchSectionTitle>สมาชิกของบ้าน</FinchSectionTitle>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {members.map((c) => (
          <li key={c.type}>
            <FinchLinkCard
              href={`${FINCH_BASE}/characters/${c.type}`}
              style={{ backgroundColor: t.soft }}
              className="grid justify-items-center gap-1 px-3 py-4 text-center"
            >
              <Chibi type={c.type} size={96} />
              <span className="text-body font-bold">{c.name}</span>
            </FinchLinkCard>
          </li>
        ))}
      </ul>
    </>
  );
}
