import Image from "next/image";
import Link from "next/link";
import { FriendFace } from "@/components/character-ui";
import { houseVars } from "@/components/tiles";
import { getCharacter } from "@/lib/data";
import { languageOf, type ContentRow } from "@/lib/posts";
import { cn } from "@/lib/utils";

/** A small pill naming the language a post is written in, in that language. */
export function LanguageTag({ code, className }: { code: string; className?: string }) {
  const language = languageOf(code);
  if (!language) return null;
  return (
    <span
      lang={language.code}
      data-language={language.code}
      className={cn(
        "shrink-0 rounded-full bg-paper-soft px-2 py-0.5 text-caption font-semibold text-ink-soft",
        className,
      )}
    >
      {language.label}
    </span>
  );
}

/**
 * One post: a 4:5 picture (or the character's face while it has none), the
 * title or quote, and who it is about. Safe in server and client components.
 */
export function ContentCard({
  post,
  className,
  ...rest
}: {
  post: ContentRow;
  className?: string;
  "data-testid"?: string;
}) {
  const c = getCharacter(post.character_type);
  return (
    <Link
      href={`/contents/${post.id}`}
      style={c ? houseVars(c.house) : undefined}
      className={cn(
        "group flex min-w-0 flex-col rounded-card-sm bg-cream p-1.5 text-ink press-card [--depth:3px] md:p-2.5",
        className,
      )}
      {...rest}
    >
      <span className="relative block aspect-[4/5] overflow-hidden rounded-tile bg-paper-soft">
        {post.cover_image_url ? (
          <Image
            src={post.cover_image_url}
            alt=""
            fill
            sizes="(max-width: 767px) 45vw, 240px"
            className="object-cover"
          />
        ) : c ? (
          <span className="absolute inset-0 grid place-items-center">
            <FriendFace type={c.type} className="w-1/2" />
          </span>
        ) : null}
      </span>
      {/* grid-cols-1 caps the track at the card width: a long title wraps instead of widening it. */}
      <span className="grid grid-cols-1 gap-1.5 px-1.5 pt-2.5 pb-1.5 md:px-2 md:pt-3.5 md:pb-2">
        <span
          lang={post.language === "en" ? "en" : undefined}
          className="line-clamp-3 text-body font-bold text-pretty wrap-break-word"
        >
          {post.title}
        </span>
        <span className="grid gap-1.5 text-caption text-ink-muted">
          <span lang="en" className="truncate">
            {post.quote_author ?? c?.name}
          </span>
          {/* Under the name, not on the cover: many covers carry their own words in the corners. */}
          <span className="flex flex-wrap items-center gap-1">
            <LanguageTag code={post.language} />
            {c ? (
              <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 font-bold text-(--house-ink)">
                {c.type}
              </span>
            ) : null}
          </span>
        </span>
      </span>
    </Link>
  );
}
