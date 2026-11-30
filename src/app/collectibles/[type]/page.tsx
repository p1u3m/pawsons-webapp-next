import { notFound } from "next/navigation";
import { CharacterCollection } from "@/components/collect/character-collection";
import { FinchPage, FinchTitle } from "@/components/finch/finch-ui";
import { BackButton } from "@/components/paper-ui";
import { houseVars } from "@/components/tiles";
import { characters, getCharacter } from "@/lib/data";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// The root loading.tsx streams, so only a fixed set of params gives a real 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  return { title: c ? `สมุดสะสม · ${c.name}` : "สมุดสะสม", robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  if (!c) notFound();

  return (
    <FinchPage style={houseVars(c.house)} className="md:max-w-xl">
      <BackButton href="/collectibles" label="กลับไปสมุดสะสมทั้งหมด" />
      <FinchTitle hint={`ของสะสม 12 ชิ้นของ ${c.name} แตะที่ช่องเพื่อดูวิธีเก็บ`}>
        สมุดสะสม
      </FinchTitle>
      <CharacterCollection type={c.type} />
    </FinchPage>
  );
}
