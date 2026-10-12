import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { characterHref } from "@/components/character-ui";
import { IconDisc, pillButton, textLink } from "@/components/pill-button";
import { PatternTile, TextTile, houseVars } from "@/components/tiles";
import { VibeNote } from "@/components/vibe-note";
import { characters, getCharacter } from "@/lib/data";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// Unknown types are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const c = getCharacter((await params).type);
  return { title: c ? `${c.name} · ${c.type}` : "Results" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const c = getCharacter((await params).type);
  if (!c) notFound();

  return (
    <div className="wrap max-w-[720px] pt-6 pb-16 md:pt-10">
      <TextTile className="justify-items-center text-center">
        <h1 lang="en" className="text-[clamp(32px,5vw,48px)]">
          You feel like {c.name}.
        </h1>
        <p className="text-lead">{c.tagline}</p>
        <Suspense fallback={null}>
          <VibeNote />
        </Suspense>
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
        <p className="max-w-[44ch] text-body text-ink-soft">{c.description}</p>
        <Link
          href={`/houses/${c.house.id}`}
          className="inline-flex min-h-11 items-center rounded-full bg-paper-soft px-4 text-body-sm font-medium text-ink"
        >
          <span lang="en">{c.house.name} House</span>
          <span aria-hidden="true">&nbsp;↗</span>
        </Link>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/share/${c.type.toLowerCase()}`} className={pillButton()}>
            แชร์เพื่อนของคุณ
            <IconDisc>↗</IconDisc>
          </Link>
          <Link
            href={characterHref(c)}
            className={pillButton({ variant: "secondary" })}
          >
            รู้จัก {c.name} ให้มากขึ้น
            <IconDisc>→</IconDisc>
          </Link>
        </div>
        <Link href="/quiz" className={textLink}>
          ลองทำอีกครั้ง
          <span aria-hidden="true">↺</span>
        </Link>
        <p className="text-caption text-ink-muted">
          ผลจากแบบทดสอบเพื่อความสนุก คุณเป็นได้มากกว่าบุคลิกเพียงแบบเดียวเสมอ
        </p>
      </TextTile>
    </div>
  );
}
