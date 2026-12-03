import { notFound } from "next/navigation";
import ShareCard from "@/components/share-card";
import { BackButton } from "@/components/paper-ui";
import { characters, getCharacter } from "@/lib/data";
import { getCharacterDetail } from "@/lib/details";
import { getT } from "@/lib/i18n/server";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// Unknown types are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

export const metadata = { title: "Share" };

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const c = getCharacter(type);
  if (!c) notFound();
  const { tr } = await getT();
  return (
    <div className="wrap page-top pb-16">
      <BackButton
        href={`/results/${type.toLowerCase()}`}
        label={tr("กลับไปดูผล", "Back to your result")}
      />
      <ShareCard character={c} keywords={getCharacterDetail(c.type).keywords} />
    </div>
  );
}
