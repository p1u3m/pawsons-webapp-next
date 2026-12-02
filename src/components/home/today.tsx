"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QuotesIcon } from "@phosphor-icons/react";
import { characterHref, FriendFace } from "@/components/character-ui";
import { ContentCard } from "@/components/content-card";
import { finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { ChibiStill, ProgressBar, themeVars } from "@/components/kit/kit";
import { SaveResultPrompt } from "@/components/quiz/save-result-prompt";
import { useAuth } from "@/lib/auth/use-auth";
import { characters, getCharacter, type Character } from "@/lib/data";
import type { ContentRow } from "@/lib/posts";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { CheckinCard } from "@/components/coins/coins";

const SLOTS = 12;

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
            เลือกโดย <span lang="en">{picker.name}</span>
            <FriendFace type={picker.type} className="w-8" />
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/** How much of this character's book the member has filled; an invitation for a visitor. */
function BookProgress({ character: c }: { character: Character }) {
  const { user, loading } = useAuth();
  const [earned, setEarned] = useState<number | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    if (!supabase) return;
    let live = true;
    supabase
      .from("member_collectibles")
      .select("collectible_id", { count: "exact", head: true })
      .eq("user_id", userId)
      .like("collectible_id", `${c.type.toLowerCase()}-%`)
      .then(({ count }) => {
        if (live) setEarned(count ?? 0);
      });
    return () => {
      live = false;
    };
  }, [userId, c.type]);

  if (loading || (userId && earned === null)) {
    return <div aria-hidden className={cn(finchCard, "h-32 animate-pulse")} />;
  }
  if (!userId) {
    // The sign-in button is in the prompt at the top of the section; here, only what waits.
    return (
      <Link
        href={`/collectibles/${c.type.toLowerCase()}`}
        className={cn(
          finchCard,
          "finch-press flex items-center gap-4 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        )}
      >
        <span
          style={{ backgroundColor: HOUSE_THEMES[c.house.id].soft }}
          className="relative size-20 shrink-0 overflow-hidden rounded-(--finch-r-tile)"
        >
          <ChibiStill type={c.type} size={80} className="absolute inset-[10%] size-[80%]" />
        </span>
        <span className="grid gap-1">
          <span className="text-body font-bold text-ink">
            สมุดของ <span lang="en">{c.name}</span> มี {SLOTS} ช่องรอให้เก็บ
          </span>
          <span className="text-body-sm text-ink-muted">
            เข้าสู่ระบบแล้วอ่านเรื่องเล่าหรือทำควิซ ของสะสมจะค่อย ๆ มาเติมทีละชิ้น
          </span>
        </span>
      </Link>
    );
  }
  return (
    <Link
      href={`/collectibles/${c.type.toLowerCase()}`}
      className={cn(
        finchCard,
        "finch-press grid gap-3 p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      )}
    >
      <span className="text-body text-ink">
        เก็บของ <span lang="en">{c.name}</span> ได้แล้ว
      </span>
      <ProgressBar
        value={earned ?? 0}
        max={SLOTS}
        label={`ของสะสมของ ${c.name}`}
        className="bg-paper-soft"
      />
      <span className="text-body-sm font-bold text-(--finch-bar)">เปิดสมุดสะสม</span>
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
  /** Today, written in Thai ("วันอังคารที่ 2 ธันวาคม"). */
  date: string;
}) {
  const friends = characters.filter((f) => f.house.id === c.house.id && f.type !== c.type);
  return (
    <section
      id="today"
      aria-labelledby="today-title"
      style={themeVars(c.house.id)}
      className="mx-auto grid w-full max-w-xl scroll-mt-4 gap-8 px-4 pt-10 pb-[calc(110px+env(safe-area-inset-bottom))] md:max-w-3xl md:pb-16"
    >
      <header className="grid gap-1 px-1">
        <p className="text-body-sm text-ink-muted">{date}</p>
        <h2 id="today-title" className="text-heading font-bold text-ink">
          วันนี้ของคุณ
        </h2>
      </header>

      <SaveResultPrompt character={c} next="/" />

      <div id="coins" className="grid scroll-mt-4 gap-3">
        <Heading>เช็กอินรายวัน</Heading>
        <CheckinCard />
      </div>

      {quote ? (
        <div className="grid gap-3">
          <Heading>คำคมประจำวัน</Heading>
          <QuoteOfTheDay post={quote} />
        </div>
      ) : null}

      {stories.length > 0 ? (
        <div className="grid gap-3">
          <Heading>
            เรื่องเล่าจาก <span lang="en">{c.name}</span>
          </Heading>
          <div className="grid grid-cols-2 gap-3">
            {stories.map((post) => (
              <ContentCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid gap-3">
        <Heading>สมุดสะสม</Heading>
        <BookProgress character={c} />
      </div>

      <div className="grid gap-3">
        <Heading>
          เพื่อนบ้าน <span lang="en">{c.house.name}</span>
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
    </section>
  );
}
