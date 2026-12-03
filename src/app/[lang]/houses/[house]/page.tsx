import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterTile, Keywords } from "@/components/character-ui";
import { BackButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { HouseTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseEmblemSrc, houseText } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { getHouseDetail } from "@/lib/details";

export function generateStaticParams() {
  return houses.map((h) => ({ house: h.id }));
}

// Unknown houses are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

const find = (id: string) => houses.find((h) => h.id === id);

export async function generateMetadata({ params }: { params: Promise<{ house: string }> }) {
  const h = find((await params).house);
  return { title: h ? `${h.name} House` : "Four houses" };
}

export default async function Page({ params }: { params: Promise<{ house: string }> }) {
  const house = find((await params).house);
  if (!house) notFound();
  const detail = getHouseDetail(house.id);
  const { lang, tr } = await getT();
  const text = houseText(house, lang);
  const members = characters.filter((c) => c.house.id === house.id);

  return (
    <article style={houseVars(house)} className="focus-ink [--focus-ring:var(--house-ink)]">
      <div className="wrap page-top">
        <BackButton href="/houses" label={tr("กลับไปบ้านทั้งสี่", "Back to the four houses")} />
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <PatternTile className="grid min-h-[260px] place-items-center p-6 md:min-h-[400px]">
            <Image
              src={houseEmblemSrc(house)}
              alt={tr(`ตราบ้าน ${house.name}`, `${house.name} house emblem`)}
              width={700}
              height={1000}
              unoptimized
              preload
              className="h-auto w-[55%] max-w-[260px]"
            />
          </PatternTile>
          <TextTile className="content-center">
            <h1 lang="en" className="text-[clamp(44px,5vw,64px)] leading-[1.06] text-(--house-ink)">
              {house.name} House
            </h1>
            <p className="text-title">{text.title}</p>
            <p lang="en" className="text-caption text-ink-muted">
              {house.groupTitle}
            </p>
            <Keywords
              words={detail.keywords}
              label={tr("บรรยากาศของบ้าน", "The feel of the house")}
            />
            <div className="grid gap-1">
              <p lang="en" className="text-lead text-ink-soft">
                “{house.motto}”
              </p>
              <p className="text-body">{text.description}</p>
            </div>
          </TextTile>
        </div>

        <section
          aria-labelledby="story-title"
          className="grid gap-4 py-12 md:grid-cols-[0.65fr_1.35fr] md:gap-12 md:py-16"
        >
          <h2 id="story-title" className="text-title md:text-heading">
            {tr("ทำความรู้จักบ้าน", "About the house")}
          </h2>
          <div className="grid max-w-[70ch] gap-3 text-lead text-ink-soft">
            {(lang === "en" ? detail.desc_en : detail.desc).split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      </div>

      <HouseTile aria-label={tr(`สมาชิกบ้าน ${house.name}`, `${house.name} members`)}>
        <h2 className="mb-5 text-title text-(--house-ink)">
          {tr(`สมาชิกบ้าน ${house.name}`, `${house.name} members`)}
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {members.map((c) => (
            <li key={c.type}>
              <CharacterTile character={c} />
            </li>
          ))}
        </ul>
      </HouseTile>

      <div className="wrap pt-3 pb-16 md:pt-4">
        <TextTile className="justify-items-center text-center">
          <h2 className="text-heading">
            {tr("เพื่อนตัวไหนคล้ายคุณ?", "Which friend is like you?")}
          </h2>
          <p className="max-w-[36ch] text-body">
            {tr(
              `${QUIZ_QUESTIONS.length} คำถามสบาย ๆ ใช้เวลาประมาณ 3 นาที`,
              `${QUIZ_QUESTIONS.length} easy questions, about 3 minutes`,
            )}
          </p>
          <Link href="/quiz" className={pillButton()}>
            {tr("ค้นหาเพื่อนของคุณ", "Find your friend")}
          </Link>
        </TextTile>
      </div>
    </article>
  );
}
