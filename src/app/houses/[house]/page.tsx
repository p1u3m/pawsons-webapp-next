import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterTile, Keywords } from "@/components/character-ui";
import { BackButton } from "@/components/paper-ui";
import { pillButton } from "@/components/pill-button";
import { HouseTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { characters, houses, houseSigilSrc } from "@/lib/data";
import { getHouseDetail } from "@/lib/details";

export function generateStaticParams() {
  return houses.map((h) => ({ house: h.id }));
}

// Unknown houses are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

const find = (id: string) => houses.find((h) => h.id === id);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ house: string }>;
}) {
  const h = find((await params).house);
  return { title: h ? `${h.name} House` : "Four houses" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ house: string }>;
}) {
  const house = find((await params).house);
  if (!house) notFound();
  const detail = getHouseDetail(house.id);
  const members = characters.filter((c) => c.house.id === house.id);

  return (
    <article
      style={houseVars(house)}
      className="focus-ink [--focus-ring:var(--house-ink)]"
    >
      <div className="wrap page-top">
        <BackButton href="/houses" label="กลับไปบ้านทั้งสี่" />
        <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
          <PatternTile className="grid min-h-[260px] place-items-center p-6 md:min-h-[400px]">
            <Image
              src={houseSigilSrc(house)}
              alt={`ตราบ้าน ${house.name}`}
              width={380}
              height={380}
              preload
              className="h-auto w-[60%] max-w-[300px]"
            />
          </PatternTile>
          <TextTile className="content-center">
            <h1
              lang="en"
              className="text-[clamp(44px,5vw,64px)] leading-[1.06] text-(--house-ink)"
            >
              {house.name} House
            </h1>
            <p className="text-title">{house.thai}</p>
            <p lang="en" className="text-caption text-ink-muted">
              {house.groupTitle}
            </p>
            <Keywords words={detail.keywords} label="บรรยากาศของบ้าน" />
            <div className="grid gap-1">
              <p lang="en" className="text-lead text-ink-soft">
                “{house.motto}”
              </p>
              <p className="text-body">{house.description}</p>
            </div>
          </TextTile>
        </div>

        <section
          aria-labelledby="story-title"
          className="grid gap-4 py-12 md:grid-cols-[0.65fr_1.35fr] md:gap-12 md:py-16"
        >
          <h2 id="story-title" className="text-title md:text-heading">
            ทำความรู้จักบ้าน
          </h2>
          <div className="grid max-w-[70ch] gap-3 text-lead text-ink-soft">
            {detail.desc.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      </div>

      <HouseTile aria-label={`สมาชิกบ้าน ${house.name}`}>
        <h2 className="mb-5 text-title text-(--house-ink)">
          สมาชิกบ้าน {house.name}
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
          <h2 className="text-heading">เพื่อนตัวไหนคล้ายคุณ?</h2>
          <p className="max-w-[36ch] text-body">
            12 คำถามสบาย ๆ ใช้เวลาประมาณ 3 นาที
          </p>
          <Link href="/quiz" className={pillButton()}>
            ค้นหาเพื่อนของคุณ
          </Link>
        </TextTile>
      </div>
    </article>
  );
}
