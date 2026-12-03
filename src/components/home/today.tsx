"use client";

import Link from "next/link";
import { QuotesIcon } from "@phosphor-icons/react";
import { characterHref, FriendFace } from "@/components/character-ui";
import { ContentCard } from "@/components/content-card";
import { finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { ChibiStill, themeVars } from "@/components/kit/kit";
import { SaveResultPrompt } from "@/components/quiz/save-result-prompt";
import { characters, getCharacter, type Character } from "@/lib/data";
import type { ContentRow } from "@/lib/posts";
import { T, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { CheckinCard } from "@/components/coins/coins";
import { CollectionGlance } from "./collection-glance";

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="px-1 text-lead font-bold text-ink">{children}</h3>;
}

/** One quote a day, picked by one of the friends, as a card that opens the post. */
function QuoteOfTheDay({ post }: { post: ContentRow }) {
  const picker = getCharacter(post.character_type);
  return (
    <Link
      href={`/contents/${post.id}`}
      className={cn(
        finchCard,
        "finch-press grid gap-4 p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      )}
    >
      <QuotesIcon aria-hidden weight="fill" className="size-8 text-(--finch-bar)" />
      <blockquote
        lang={post.language === "en" ? "en" : undefined}
        className="text-title leading-snug font-bold text-ink"
      >
        {post.title}
      </blockquote>
      <span className="flex items-center justify-between gap-3 text-body-sm text-ink-muted">
        {post.quote_author ? <span lang="en">{post.quote_author}</span> : <span />}
        {picker ? (
          <span className="flex items-center gap-2">
            <T th="เลือกโดย" en="Picked by" /> <span lang="en">{picker.name}</span>
            <FriendFace type={picker.type} className="w-8" />
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/**
 * Below the room: today's quote, two stories from the visitor's character, their collection book
 * and the other friends in the same house. Everything changes once a day (Bangkok time).
 */
export function Today({
  character: c,
  quote,
  stories,
  date,
}: {
  character: Character;
  quote: ContentRow | undefined;
  stories: ContentRow[];
  /** Today, in the page's language ("วันอังคารที่ 2 ธันวาคม", "Tuesday 2 December"). */
  date: string;
}) {
  const { tr } = useT();
  const friends = characters.filter((f) => f.house.id === c.house.id && f.type !== c.type);
  return (
    <section
      id="today"
      aria-labelledby="today-title"
      style={themeVars(c.house.id)}
      className="wrap grid scroll-mt-4 gap-8 pt-10 pb-[calc(110px+env(safe-area-inset-bottom))] md:pt-14 md:pb-20"
    >
      <header className="grid gap-1 px-1">
        <p className="text-body-sm text-ink-muted">{date}</p>
        <h2 id="today-title" className="text-heading font-bold text-ink">
          {tr("วันนี้ของคุณ", "Your day")}
        </h2>
      </header>

      <SaveResultPrompt character={c} next="/" />

      {/* Phones: one column in reading order. Computers: today's quote and stories on the left,
          the check-in, book and neighbours on the right. */}
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-start md:gap-x-8 md:gap-y-10">
        <div id="coins" className="grid scroll-mt-4 gap-3 md:col-start-2 md:row-start-1">
          <Heading>{tr("เช็กอินรายวัน", "Daily check-in")}</Heading>
          <CheckinCard />
        </div>

        {quote ? (
          <div className="grid gap-3 md:col-start-1 md:row-start-1">
            <Heading>{tr("คำคมประจำวัน", "Quote of the day")}</Heading>
            <QuoteOfTheDay post={quote} />
          </div>
        ) : null}

        {stories.length > 0 ? (
          <div className="grid gap-3 md:col-start-1 md:row-span-2 md:row-start-2">
            <Heading>
              {tr("เรื่องเล่าจาก", "Stories from")} <span lang="en">{c.name}</span>
            </Heading>
            <div className="grid grid-cols-2 gap-3">
              {stories.map((post) => (
                <ContentCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 md:col-start-2 md:row-start-2">
          <Heading>{tr("สมุดสะสม", "Collection book")}</Heading>
          <CollectionGlance character={c} />
        </div>

        <div className="grid gap-3 md:col-start-2 md:row-start-3">
          <Heading>
            {tr("เพื่อนบ้าน", "Neighbours in")} <span lang="en">{c.house.name}</span>
          </Heading>
          <ul className="grid grid-cols-3 gap-3">
            {friends.map((f) => (
              <li key={f.type} className="min-w-0">
                <Link
                  href={characterHref(f)}
                  className={cn(
                    finchCard,
                    "finch-press grid h-full justify-items-center gap-1.5 p-2 pb-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  )}
                >
                  {/* A fixed square: tall and wide pictures both fit inside without resizing the card. */}
                  <span
                    style={{ backgroundColor: HOUSE_THEMES[f.house.id].soft }}
                    className="relative block aspect-square w-full overflow-hidden rounded-(--finch-r-tile)"
                  >
                    <ChibiStill
                      type={f.type}
                      size={120}
                      className="absolute inset-[12%] size-[76%] object-contain"
                    />
                  </span>
                  <span lang="en" className="text-body-sm font-bold text-ink">
                    {f.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
