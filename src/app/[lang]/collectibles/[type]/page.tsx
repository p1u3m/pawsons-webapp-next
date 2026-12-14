import { redirect } from "next/navigation";
import { FEATURES } from "@/lib/features";
import { notFound } from "next/navigation";
import { CharacterCollection } from "@/components/collect/character-collection";
import { FinchPage, FinchTitle } from "@/components/finch/finch-ui";
import { BackButton } from "@/components/paper-ui";
import { houseVars } from "@/components/tiles";
import { characters, getCharacter } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// The root loading.tsx streams, so only a fixed set of params gives a real 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  const book = (await getT()).tr("สมุดสะสม", "Collection book");
  return { title: c ? `${book} · ${c.name}` : book, robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  if (!FEATURES.collectibles) redirect("/");
  const c = getCharacter((await params).type);
  if (!c) notFound();
  const { tr } = await getT();

  return (
    <FinchPage style={houseVars(c.house)} className="gap-5 md:max-w-3xl md:gap-6">
      <BackButton
        href="/collectibles"
        label={tr("กลับไปสมุดสะสมทั้งหมด", "Back to the whole collection")}
      />
      <FinchTitle
        hint={tr(
          `ของสะสม 12 ชิ้นของ ${c.name} แตะที่ช่องเพื่อดูวิธีเก็บ`,
          `${c.name}'s 12 gifts. Tap a slot to see how to collect it.`,
        )}
      >
        {tr(`สมุดสะสมของ ${c.name}`, `${c.name}'s collection book`)}
      </FinchTitle>
      <CharacterCollection type={c.type} />
    </FinchPage>
  );
}
