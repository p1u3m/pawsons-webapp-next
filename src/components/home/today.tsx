"use client";

import Link from "next/link";
import { QuotesIcon } from "@phosphor-icons/react";
import { characterHref, FriendFace } from "@/components/character-ui";
import { ContentCard } from "@/components/content-card";
import { finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { ChibiStill, themeVars } from "@/components/kit/kit";
import { SaveResultPrompt } from "@/components/quiz/save-result-prompt";
import { relationLabels, relations, type RelationKind } from "@/lib/character-relations";
import { getCharacter, type Character } from "@/lib/data";
import type { ContentRow } from "@/lib/posts";
import { T, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { CheckinCard } from "@/components/coins/coins";
import { CollectionGlance } from "./collection-glance";
import { FEATURES } from "@/lib/features";
import { DailyMissions, HubHeading, useMemberHub } from "./hub";

/** One quote a day, picked by one of the friends, as a card that opens the post. */
function QuoteOfTheDay({ post }: { post: ContentRow }) {
  const picker = getCharacter(post.character_type);
  return (
    <Link
      href={`/contents/${post.id}`}
      className={cn(
        finchCard,
        "finch-press grid content-between gap-4 p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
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

/** A row of two blocks side by side from md; one column on a phone. */
const pair = "grid gap-8 md:grid-cols-2 md:items-start md:gap-6";
/** A pair whose two cards share one height. */
const evenPair = "grid gap-8 md:grid-cols-2 md:gap-6";
/** A title over a card that grows to the row's height. */
const tall = "grid grid-rows-[auto_1fr] gap-3";

const relationKinds: RelationKind[] = ["pair", "enemy", "blindspot"];

/**
 * Three friends from other houses, from this character's side: the best match, the playful
 * opposite and the one who sees what we miss, each with one line on why. Each opens that friend.
 */
function ThreeFriends({ character: c }: { character: Character }) {
  const { tr } = useT();
  const entry = relations[c.type];
  if (!entry) return null;
  return (
    <div className="grid gap-3">
      <HubHeading>
        {tr("เพื่อนสามแบบของ", "Three kinds of friends for")} <span lang="en">{c.name}</span>
      </HubHeading>
      <ul className="grid gap-3">
        {relationKinds.map((kind) => {
          const other = getCharacter(entry[kind].type);
          if (!other) return null;
          const t = HOUSE_THEMES[other.house.id];
          const label = relationLabels[kind];
          return (
            <li key={kind}>
              <Link
                href={characterHref(other)}
                className={cn(
                  finchCard,
                  "finch-press flex items-center gap-4 p-3 pr-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                )}
              >
                <span
                  style={{ backgroundColor: t.soft }}
                  className="relative block size-20 shrink-0 overflow-hidden rounded-(--finch-r-tile)"
                >
                  <ChibiStill
                    type={other.type}
                    size={80}
                    className="absolute inset-[10%] size-[80%] object-contain"
                  />
                </span>
                <span className="grid min-w-0 gap-1">
                  <span
                    style={{ backgroundColor: t.soft, color: t.bar }}
                    className="w-fit rounded-full px-2.5 py-0.5 text-caption font-bold"
                  >
                    {tr(label.title, label.titleEn)}
                  </span>
                  <span className="flex items-center gap-2 text-body font-bold text-ink">
                    <span lang="en">{other.name}</span>
                    <span className="text-caption font-semibold text-ink-muted">{other.type}</span>
                  </span>
                  <span className="line-clamp-2 text-body-sm text-ink-muted">
                    {tr(entry[kind].why, entry[kind].whyEn)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Below the room: the member's hub for the day, in rows that read top to bottom on a phone and
 * pair up side by side on a computer: today's missions beside the check-in; the quote
 * beside two stories from their character; the collection book beside three friends from other houses. The daily
 * picks change once a day (Bangkok time).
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
  const hub = useMemberHub();
  const member = hub.status !== "guest";
  return (
    <section
      id="today"
      aria-labelledby="today-title"
      style={themeVars(c.house.id)}
      className="wrap grid scroll-mt-4 grid-cols-[minmax(0,1fr)] gap-10 pt-10 pb-[calc(110px+env(safe-area-inset-bottom))] md:gap-14 md:pt-14 md:pb-20"
    >
      <div className="grid gap-5">
        <header className="grid gap-1 px-1">
          <p className="text-body-sm text-ink-muted">{date}</p>
          <h2 id="today-title" className="text-heading font-bold text-ink">
            {tr("วันนี้ของคุณ", "Your day")}
          </h2>
        </header>
        <SaveResultPrompt character={c} next="/" />
      </div>

      {/* What to do today. */}
      {FEATURES.missions || FEATURES.coins ? (
        <div className={evenPair}>
          {member && FEATURES.missions ? (
            <div className={tall}>
              <HubHeading>{tr("ภารกิจวันนี้", "Today's missions")}</HubHeading>
              <DailyMissions character={c} hub={hub} quote={quote} stories={stories} />
            </div>
          ) : null}
          {FEATURES.coins ? (
            <div id="coins" className={cn(tall, "scroll-mt-4")}>
              <HubHeading>{tr("เช็กอินรายวัน", "Daily check-in")}</HubHeading>
              <CheckinCard />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* What to read today. */}
      {quote || stories.length > 0 ? (
        <div className={evenPair}>
          {quote ? (
            <div className={tall}>
              <HubHeading>{tr("คำคมประจำวัน", "Quote of the day")}</HubHeading>
              <QuoteOfTheDay post={quote} />
            </div>
          ) : null}
          {stories.length > 0 ? (
            <div className={tall}>
              <HubHeading href={characterHref(c)} more={tr(`หน้าของ ${c.name}`, c.name)}>
                {tr("เรื่องเล่าจาก", "Stories from")} <span lang="en">{c.name}</span>
              </HubHeading>
              <div className="grid grid-cols-2 gap-3">
                {stories.map((post) => (
                  <ContentCard key={post.id} post={post} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* The member's own things. */}
      {FEATURES.collectibles ? (
        <div className={pair}>
          <div className="grid gap-3">
            <HubHeading>{tr("สมุดสะสม", "Collection book")}</HubHeading>
            <CollectionGlance character={c} />
          </div>
          <ThreeFriends character={c} />
        </div>
      ) : (
        <ThreeFriends character={c} />
      )}
    </section>
  );
}
