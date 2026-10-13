import Image from "next/image";
import Link from "next/link";
import { FriendFace } from "@/components/character-ui";
import { houseVars } from "@/components/tiles";
import { getCharacter } from "@/lib/data";
import type { ContentRow, PostLayout } from "@/lib/posts";
import { cn } from "@/lib/utils";

/**
 * One post: a 4:5 picture (or the character's face while it has none), the
 * title or quote, and who it is about. Safe in server and client components.
 */
export function ContentCard({
  post,
  layout,
  className,
  ...rest
}: {
  post: ContentRow;
  layout: PostLayout;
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
          lang={layout === "quote" ? "en" : undefined}
          className="line-clamp-3 text-body font-bold text-pretty wrap-break-word"
        >
          {post.title}
        </span>
        <span className="flex items-center justify-between gap-2 text-caption text-ink-muted">
          <span lang="en" className="truncate">
            {post.quote_author ?? c?.name}
          </span>
          {c ? (
            <span className="shrink-0 rounded-full bg-(--band) px-2 py-0.5 font-bold text-(--house-ink)">
              {c.type}
            </span>
          ) : null}
        </span>
      </span>
    </Link>
  );
}
