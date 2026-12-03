import Image from "next/image";
import Link from "next/link";
import { CaretRightIcon, PawPrintIcon } from "@phosphor-icons/react";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { getCharacter, type Character } from "@/lib/data";
import { T, useT } from "@/lib/i18n/client";
import { categoryEn, type CategoryRow, type ContentRow } from "@/lib/posts";
import { cn } from "@/lib/utils";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** About how long a post takes to read: Thai runs near 400 characters a minute, never under one. */
export function readMinutes(post: ContentRow): number {
  const length = (post.body_1 ?? "").length + (post.body_2 ?? "").length;
  return Math.max(1, Math.round(length / 400));
}

function categoryLabel(categories: CategoryRow[], slug: string) {
  const label = categories.find((c) => c.slug === slug)?.label ?? slug;
  return <T th={label} en={categoryEn(slug, label)} />;
}

/**
 * A friend's round profile picture: head and shoulders cut from the full picture by
 * scripts/make-character-avatars.py, served as the PNG itself (not converted to WebP).
 */
function Face({ character, className }: { character: Character; className?: string }) {
  return (
    <Image
      src={`/characters/avatars/${character.type}.png`}
      alt=""
      width={192}
      height={192}
      unoptimized
      className={cn("size-full object-cover", className)}
    />
  );
}

/** The post's cover, or its friend's PNG picture on the house tint while it has none. */
function Cover({
  post,
  character,
  sizes,
  className,
  face,
}: {
  post: ContentRow;
  character: Character | undefined;
  sizes: string;
  className?: string;
  /** A small frame: the face reads better than the whole friend. */
  face?: boolean;
}) {
  const soft = character ? HOUSE_THEMES[character.house.id].soft : undefined;
  return (
    <span
      style={{ backgroundColor: soft }}
      className={cn("relative grid place-items-center overflow-hidden bg-paper-soft", className)}
    >
      {post.cover_image_url ? (
        <Image src={post.cover_image_url} alt="" fill sizes={sizes} className="object-cover" />
      ) : character && face ? (
        <Face character={character} />
      ) : character ? (
        <Image src={character.image} alt="" fill unoptimized className="object-contain p-[8%]" />
      ) : null}
    </span>
  );
}

/** The round faces above the posts: tap one to see only that friend's posts. */
export function CharacterRow({
  types,
  active,
  onChange,
  all,
}: {
  types: string[];
  active: string;
  onChange: (type: string) => void;
  all: string;
}) {
  const { tr } = useT();
  const item = (key: string, label: string, face: React.ReactNode, soft?: string) => (
    <button
      key={key}
      type="button"
      aria-pressed={active === key}
      onClick={() => onChange(key)}
      className={cn(
        "group grid min-w-0 shrink-0 justify-items-center gap-1 rounded-2xl p-0.5",
        focus,
      )}
    >
      <span
        style={{ backgroundColor: soft }}
        className="grid size-14 place-items-center overflow-hidden rounded-full bg-white ring-[3px] ring-white group-aria-pressed:ring-ink lg:size-10 xl:size-12"
      >
        {face}
      </span>
      <span
        lang={key === all ? undefined : "en"}
        className="max-w-full truncate text-caption font-semibold lg:text-[11px] xl:text-caption text-ink-muted group-aria-pressed:font-bold group-aria-pressed:text-ink"
      >
        {label}
      </span>
    </button>
  );
  return (
    <div role="group" aria-label={tr("กรองตามตัวละคร", "Filter by character")} className="contents">
      {item(all, tr("ทุกตัว", "All"), <PawPrintIcon size={24} weight="fill" aria-hidden />)}
      {types.map((type) => {
        const c = getCharacter(type);
        if (!c) return null;
        return item(c.type, c.name, <Face character={c} />, HOUSE_THEMES[c.house.id].soft);
      })}
    </div>
  );
}

/** The first post, large: picture, title, category and reading time. */
export function FeaturedPost({
  post,
  categories,
  isNew,
}: {
  post: ContentRow;
  categories: CategoryRow[];
  isNew: boolean;
}) {
  return (
    <Link
      href={`/contents/${post.id}`}
      className={cn(
        "press-card grid overflow-hidden rounded-(--finch-r-card) bg-white text-ink [--depth:3px] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]",
        focus,
      )}
    >
      <span className="relative grid">
        <Cover
          post={post}
          character={getCharacter(post.character_type)}
          sizes="(max-width: 767px) 90vw, 560px"
          className="aspect-[16/11] md:aspect-auto md:min-h-72"
        />
        {isNew ? (
          <span className="absolute top-3 left-3 rounded-full bg-(--finch-bar) px-3 py-1 text-caption font-bold text-white">
            <T th="เรื่องใหม่" en="New" />
          </span>
        ) : null}
      </span>
      <span className="grid content-center gap-1.5 p-4 md:p-6">
        <span
          lang={post.language === "en" ? "en" : undefined}
          className="text-lead leading-snug font-bold text-pretty md:text-title"
        >
          {post.title}
        </span>
        <span className="text-body-sm text-ink-muted">
          {categoryLabel(categories, post.category)} ·{" "}
          <T th={`อ่าน ${readMinutes(post)} นาที`} en={`${readMinutes(post)} min read`} />
        </span>
      </span>
    </Link>
  );
}

/** A few posts as rows: a small picture, the title and the category. No language tags. */
export function PostRows({
  posts,
  categories,
}: {
  posts: ContentRow[];
  categories: CategoryRow[];
}) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-(--finch-r-card) bg-white">
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={`/contents/${post.id}`}
            className="flex min-h-18 items-center gap-3 px-3 py-3 text-ink outline-ink hover:bg-paper-soft focus-visible:outline-2 focus-visible:-outline-offset-2 md:px-4"
          >
            <Cover
              post={post}
              character={getCharacter(post.character_type)}
              sizes="56px"
              face
              className="size-14 shrink-0 rounded-xl"
            />
            <span className="grid min-w-0 grow gap-0.5">
              <span
                lang={post.language === "en" ? "en" : undefined}
                className="line-clamp-2 text-body font-bold"
              >
                {post.title}
              </span>
              <span className="text-caption text-ink-muted">
                {categoryLabel(categories, post.category)}
              </span>
            </span>
            <CaretRightIcon
              size={18}
              weight="bold"
              aria-hidden
              className="shrink-0 text-ink-faint"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
