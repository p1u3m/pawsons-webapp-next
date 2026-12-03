import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { CharacterRelated } from "@/components/character-related";
import { CharacterRelations } from "@/components/character-relations";
import { CharacterSections } from "@/components/character-sections";
import { characterHref, FriendFace, Keywords } from "@/components/character-ui";
import { BackButton, ChipLink, SectionTitle } from "@/components/paper-ui";
import { QuizInvite } from "@/components/home-sections";
import { HouseTile, PatternTile, TextTile, houseVars } from "@/components/tiles";
import { getContentsOfCharacter } from "@/lib/contents";
import { characters, getCharacter, houseEmblemSrc, houseSigilSrc } from "@/lib/data";
import { getProductsOfCharacter } from "@/lib/shop/products";
import { getCharacterDetail, getCharacterSections, getHouseDetail } from "@/lib/details";
import { getT } from "@/lib/i18n/server";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// The related posts and products are read with the public client, so the page stays static and
// refreshes at most every 5 minutes (like /shop and /contents).
export const revalidate = 300;

// Unknown types are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  return { title: c ? `${c.name} · ${c.type}` : "Characters" };
}

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  if (!c) notFound();
  const { lang, tr } = await getT();
  const en = lang === "en";
  const detail = getCharacterDetail(c.type);
  const sections = getCharacterSections(c.type);
  const [posts, products] = await Promise.all([
    // Stories in the site's language only, like /contents.
    getContentsOfCharacter(c.type, 4, { language: lang }),
    getProductsOfCharacter(c.type, 4, lang),
  ]);
  const house = getHouseDetail(c.house.id);
  const mates = characters.filter((x) => x.house.id === c.house.id);
  const index = characters.findIndex((x) => x.type === c.type);
  const previous = characters[(index + characters.length - 1) % characters.length];
  const next = characters[(index + 1) % characters.length];

  return (
    <article style={houseVars(c.house)} className="focus-ink [--focus-ring:var(--house-ink)]">
      <div className="wrap page-top">
        <BackButton
          href="/characters"
          label={tr("กลับไปหน้าเพื่อนทั้งหมด", "Back to all friends")}
        />
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <PatternTile className="grid min-h-[280px] place-items-center p-6 md:min-h-[420px]">
            <Image
              src={`/characters/reference/chibis/${c.type}.webp`}
              alt={`${c.name} · ${c.type}`}
              width={480}
              height={480}
              unoptimized
              preload
              className="h-auto w-[80%] max-w-[360px] object-contain"
            />
          </PatternTile>
          <TextTile className="content-center">
            <h1
              lang="en"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[clamp(48px,6vw,72px)] leading-[1.06] text-(--house-ink)"
            >
              <span className="[text-box:trim-both_cap_alphabetic]">{c.name}</span>
              <span className="rounded-full border border-line-strong px-4 py-3 text-body leading-none font-semibold tracking-wider [text-box:trim-both_cap_alphabetic]">
                {c.type}
              </span>
            </h1>
            <p lang="en" className="text-title text-ink">
              {detail.name_en}
            </p>
            <Keywords words={detail.keywords} label={tr("ลักษณะบุคลิก", "Personality")} />
            <div className="grid gap-1">
              <p lang="en" className="text-lead text-ink-soft">
                “{detail.tagline_en}”
              </p>
              {en ? null : <p className="text-body">{detail.tagline_th}</p>}
            </div>
            <Link
              href={`/houses/${c.house.id}`}
              className="flex w-full items-center gap-4 rounded-card-sm bg-(--band) p-3 pr-5 text-(--house-ink) press-card [--depth:3px]"
            >
              <Image
                src={houseSigilSrc(c.house)}
                alt=""
                width={72}
                height={72}
                className="size-16 shrink-0 md:size-[72px]"
              />
              <span className="grid min-w-0 flex-1">
                <small className="text-caption">
                  {tr(`บ้านของ ${c.name}`, `${c.name}'s house`)}
                </small>
                <strong lang="en" className="text-[clamp(22px,3vw,30px)] leading-tight">
                  {c.house.name} House
                </strong>
              </span>
              <ArrowUpRightIcon size={24} aria-hidden="true" className="shrink-0" />
            </Link>
          </TextTile>
        </div>

        <section
          aria-labelledby="about-title"
          className="grid gap-4 py-12 md:grid-cols-[0.65fr_1.35fr] md:gap-12 md:py-16"
        >
          <SectionTitle id="about-title">{tr(`รู้จัก ${c.name}`, `Meet ${c.name}`)}</SectionTitle>
          <p className="max-w-[70ch] text-lead text-ink-soft">
            {en ? detail.desc_en : detail.desc}
          </p>
        </section>

        <figure className="mx-auto mb-12 max-w-[800px] text-center md:mb-16">
          <blockquote className="grid gap-3">
            <p
              lang="en"
              className="text-[clamp(22px,2.5vw,32px)] leading-[1.5] text-balance text-(--house-ink)"
            >
              “{detail.quote_en}”
            </p>
            {en ? null : <p className="text-body text-ink-soft">{detail.quote_th}</p>}
          </blockquote>
          <figcaption className="mt-4 flex flex-wrap justify-center gap-x-3 text-body-sm text-(--house-ink)">
            <span lang="en">{detail.author_en}</span>
            {en ? null : <span>{detail.author_th}</span>}
          </figcaption>
        </figure>

        <section aria-labelledby="sections-title" className="grid gap-6 pb-12 md:gap-8 md:pb-16">
          <SectionTitle id="sections-title">
            {tr(`เจาะลึก ${c.name}`, `${c.name} up close`)}
          </SectionTitle>
          <CharacterSections name={c.name} sections={sections} labelledBy="sections-title" />
        </section>

        <CharacterRelations name={c.name} type={c.type} />
      </div>

      <HouseTile aria-labelledby="house-title">
        <div className="grid items-center gap-6 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
          <Image
            src={houseEmblemSrc(c.house)}
            alt={tr(`ตราประจำบ้าน ${c.house.name}`, `${c.house.name} house emblem`)}
            width={700}
            height={1000}
            unoptimized
            className="mx-auto h-auto w-[150px] md:w-[min(100%,210px)]"
          />
          <div className="grid justify-items-start gap-3">
            <h2
              id="house-title"
              lang="en"
              className="text-[clamp(28px,3.2vw,44px)] text-(--house-ink)"
            >
              {c.house.name} House
            </h2>
            <p lang="en" className="text-lead text-(--house-ink)">
              {house.sub}
            </p>
            <p lang={en ? "en" : undefined} className="text-lead text-(--house-ink)">
              “{en ? house.motto_en : house.motto_th}”
            </p>
            <Keywords
              words={house.keywords}
              label={tr("บุคลิกของบ้าน", "House personality")}
              onTint
            />
            <ChipLink href={`/houses/${c.house.id}`}>
              {tr(`รู้จักบ้าน ${c.house.name}`, `Meet ${c.house.name} House`)}
              <ArrowUpRightIcon size={16} aria-hidden="true" />
            </ChipLink>
          </div>
        </div>
        <h3 className="mt-8 mb-4 border-t border-line-strong pt-6 text-title">
          {tr("สมาชิกในบ้าน", "House members")}
        </h3>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {mates.map((m) => (
            <li key={m.type}>
              <Link
                href={characterHref(m)}
                aria-current={m.type === c.type ? "page" : undefined}
                className="flex min-h-11 flex-col gap-3 rounded-card-sm bg-cream p-4 text-(--house-ink) hover:-translate-y-0.5"
              >
                <span className="relative mx-auto block aspect-square w-3/5">
                  <Image
                    src={m.image}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 25vw, 120px"
                    className="object-contain"
                  />
                </span>
                <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <strong lang="en" className="text-lead">
                    {m.name}
                  </strong>
                  <span className="rounded-full border border-(--house-ink)/30 bg-white px-2 py-0.5 text-caption [[aria-current=page]_&]:border-(--house-ink) [[aria-current=page]_&]:bg-(--house-ink) [[aria-current=page]_&]:text-cream">
                    {m.type}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </HouseTile>

      <div className="wrap pt-12 md:pt-16">
        <CharacterRelated name={c.name} type={c.type} posts={posts} products={products} />
        <QuizInvite house />
      </div>

      <nav
        aria-label={tr("ตัวละครก่อนหน้าและถัดไป", "Previous and next character")}
        className="wrap grid grid-cols-2 gap-4 pt-8 pb-16"
      >
        <Link href={characterHref(previous)} className="flex min-h-11 items-center gap-3 py-3">
          <ArrowLeftIcon size={20} aria-hidden="true" className="max-md:hidden" />
          <FriendFace type={previous.type} className="w-11 shrink-0 md:w-[60px]" />
          <span className="grid min-w-0">
            <small className="text-caption text-ink-muted">
              {tr("เพื่อนก่อนหน้า", "Previous friend")}
            </small>
            <strong lang="en" className="text-lead">
              {previous.name}
            </strong>
          </span>
        </Link>
        <Link
          href={characterHref(next)}
          className="flex min-h-11 items-center justify-end gap-3 py-3 text-right"
        >
          <span className="grid min-w-0">
            <small className="text-caption text-ink-muted">
              {tr("เพื่อนถัดไป", "Next friend")}
            </small>
            <strong lang="en" className="text-lead">
              {next.name}
            </strong>
          </span>
          <FriendFace type={next.type} className="w-11 shrink-0 md:w-[60px]" />
          <ArrowRightIcon size={20} aria-hidden="true" className="max-md:hidden" />
        </Link>
      </nav>
    </article>
  );
}
