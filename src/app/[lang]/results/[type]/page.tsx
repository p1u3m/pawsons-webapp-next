import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { characterHref } from "@/components/character-ui";
import { ArrowRightIcon, ArrowUpRightIcon, ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
import { kitButton } from "@/components/kit/kit";
import { textLink } from "@/components/pill-button";
import { SaveResultPrompt } from "@/components/quiz/save-result-prompt";
import { PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characterText, characters, getCharacter } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// Unknown types are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  return { title: c ? `${c.name} · ${c.type}` : "Results" };
}

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  if (!c) notFound();
  const { lang, tr } = await getT();
  const text = characterText(c, lang);

  return (
    <div className="wrap max-w-[720px] pt-6 pb-16 md:pt-10">
      <TextTile className="justify-items-center text-center">
        <h1 lang="en" className="text-[clamp(32px,5vw,48px)]">
          You feel like {c.name}.
        </h1>
        <p className="text-lead">{text.tagline}</p>
        <PatternTile
          style={houseVars(c.house)}
          className="relative grid aspect-square w-full max-w-[360px] place-items-center"
        >
          <Image
            src={c.image}
            alt={`${c.name} · ${c.type}`}
            width={480}
            height={480}
            preload
            className="size-[80%] object-contain"
          />
          <span className="absolute right-3 bottom-3 rounded-full bg-cream px-4 py-1.5 text-lead font-semibold text-(--house-ink) shadow-soft">
            {c.type}
          </span>
        </PatternTile>
        <p className="max-w-[44ch] text-body text-ink-soft">{text.description}</p>
        <Link
          href={`/houses/${c.house.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-paper-soft px-4 text-body-sm font-bold text-ink hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span lang="en">{c.house.name} House</span>
          <ArrowUpRightIcon size={14} weight="bold" aria-hidden />
        </Link>
        {/* The main action fills the row on a phone; the two sit side by side on a wide screen. */}
        <div
          style={houseVars(c.house)}
          className="grid w-full max-w-md gap-3 [--finch-bar:var(--house-ink)] sm:flex sm:justify-center"
        >
          <Link href={`/share/${c.type.toLowerCase()}`} className={kitButton()}>
            <ShareNetworkIcon size={20} weight="bold" aria-hidden />
            {tr("แชร์เพื่อนของคุณ", "Share your friend")}
          </Link>
          <Link href={characterHref(c)} className={kitButton({ tone: "outline" })}>
            {tr(`รู้จัก ${c.name} ให้มากขึ้น`, `Get to know ${c.name}`)}
            <ArrowRightIcon size={18} weight="bold" aria-hidden />
          </Link>
        </div>
        <SaveResultPrompt
          character={c}
          next={`/results/${c.type.toLowerCase()}`}
          onlyAfterQuiz
          className="max-w-md"
        />
        <Link href="/quiz" className={textLink}>
          {tr("ลองทำอีกครั้ง", "Take it again")}
          <span aria-hidden="true">↺</span>
        </Link>
        <p className="text-caption text-balance text-ink-muted">
          {tr(
            "ผลจากแบบทดสอบเพื่อความสนุก คุณเป็นได้มากกว่าบุคลิกเพียงแบบเดียวเสมอ",
            "A result from a quiz for fun. You are always more than one personality.",
          )}
        </p>
      </TextTile>
    </div>
  );
}
