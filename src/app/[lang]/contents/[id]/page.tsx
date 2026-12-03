import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FriendFace, characterHref } from "@/components/character-ui";
import { ReadTracker } from "@/components/collect/read-tracker";
import { LanguageTag } from "@/components/content-card";
import { ContentRelated } from "@/components/content-related";
import { BackButton } from "@/components/paper-ui";
import { PicturePlaceholder } from "@/components/picture-placeholder";
import { PostActions } from "@/components/post-actions";
import {
  getCategories,
  getContent,
  getContents,
  getContentsOfCategoryByOthers,
  getContentsOfCharacter,
  getContentsOfSituationByOthers,
} from "@/lib/contents";
import { characters, getCharacter } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { layoutOf, parseContentId } from "@/lib/posts";

// New posts appear without a rebuild: unknown ids render on demand, then are cached.
export const revalidate = 300;

const RELATED_POOL = 48;

export async function generateStaticParams() {
  return (await getContents()).map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const id = parseContentId((await params).id);
  const post = id ? await getContent(id) : null;
  return { title: post ? post.title.slice(0, 60) : (await getT()).tr("เรื่องเล่า", "Stories") };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = parseContentId((await params).id);
  if (id === null) notFound();
  const { lang: siteLang, tr } = await getT();
  const [post, categories] = await Promise.all([getContent(id), getCategories(siteLang)]);
  if (!post) notFound();
  // Related posts are in the same language as this one. A bigger pool than the strips show: the
  // browser picks a different set each load.
  const c = getCharacter(post.character_type);
  // The other friends of the same house (not this character).
  const houseMates = c
    ? characters.filter((x) => x.house.id === c.house.id && x.type !== c.type).map((x) => x.type)
    : [];
  const [sameCharacter, sameTopic] = await Promise.all([
    getContentsOfCharacter(post.character_type, RELATED_POOL, {
      exceptId: post.id,
      language: post.language,
    }),
    // "The same topic": a situation post has a number shared by every character's version of the
    // story; a post without one (a quote) falls back to its category.
    post.situation_no === null
      ? getContentsOfCategoryByOthers(post, RELATED_POOL)
      : getContentsOfSituationByOthers(post, RELATED_POOL),
  ]);
  const topicLabel =
    post.situation_no === null
      ? (categories.find((x) => x.slug === post.category)?.label ??
        tr("หัวข้อเดียวกัน", "Same topic"))
      : tr("เรื่องเดียวกัน", "The same story");

  const quote = layoutOf(post.category, categories) === "quote";
  // Mark a post written in another language than the page so it is read in its own.
  const lang = post.language !== siteLang ? post.language : undefined;

  return (
    <div className="wrap page-top pb-16">
      <BackButton href="/contents" label={tr("กลับไปหน้าเรื่องเล็ก ๆ", "Back to stories")} />
      <article className="grid items-start gap-8 md:grid-cols-[minmax(0,460px)_1fr] md:gap-14">
        <ReadTracker contentId={post.id} />
        <div className="relative aspect-[4/5] overflow-hidden rounded-card-sm bg-paper-soft">
          {post.cover_image_url ? (
            <Image
              src={post.cover_image_url}
              alt=""
              fill
              preload
              sizes="(max-width: 767px) 92vw, 460px"
              className="object-cover"
            />
          ) : (
            <PicturePlaceholder />
          )}
        </div>
        <div className="grid max-w-[60ch] gap-4">
          <LanguageTag code={post.language} className="justify-self-start" />
          {quote ? (
            <>
              <h1 lang={lang} className="text-[clamp(28px,3.6vw,40px)] leading-[1.35] text-balance">
                “{post.title}”
              </h1>
              {post.quote_author ? (
                <p lang={lang} className="text-lead text-ink-muted">
                  {post.quote_author}
                </p>
              ) : null}
            </>
          ) : (
            <>
              <h1 lang={lang} className="text-[clamp(28px,3.6vw,40px)] leading-[1.25] text-balance">
                {post.title}
              </h1>
              {post.body_1 ? (
                <p lang={lang} className="text-lead text-ink-soft text-pretty">
                  {post.body_1}
                </p>
              ) : null}
              {post.body_2 ? (
                <p lang={lang} className="text-body text-ink-soft text-pretty">
                  {post.body_2}
                </p>
              ) : null}
            </>
          )}
          {c ? (
            <Link
              href={characterHref(c)}
              className="mt-2 inline-flex min-h-11 items-center gap-3 justify-self-start rounded-full bg-cream py-1.5 pr-4 pl-1.5 text-body-sm font-semibold press-card [--depth:3px]"
            >
              <FriendFace type={c.type} className="w-9 rounded-full" />
              <span lang="en">{c.name}</span>
              <span className="text-ink-muted">{c.type}</span>
            </Link>
          ) : null}
          <PostActions contentId={post.id} title={post.title} initialLikes={post.like_count} />
        </div>
      </article>
      <ContentRelated
        characterName={c?.name ?? null}
        topicLabel={topicLabel}
        houseName={c?.house.name ?? null}
        houseTypes={houseMates}
        sameCharacter={sameCharacter}
        sameTopic={sameTopic}
      />
    </div>
  );
}
