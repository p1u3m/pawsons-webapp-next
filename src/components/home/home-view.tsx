"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/use-auth";
import { bangkokDay, pickForDay } from "@/lib/daily";
import { getCharacter } from "@/lib/data";
import { greetingFor } from "@/lib/greetings";
import { useLang } from "@/lib/i18n/client";
import { LOCALE } from "@/lib/i18n/lang";
import type { ContentRow } from "@/lib/posts";
import { readQuizResult, saveQuizResult } from "@/lib/quiz-result";
import { createClient } from "@/lib/supabase/client";
import { CharacterRoom } from "./character-room";
import { CoinsProvider, RoomItems } from "@/components/coins/coins";
import { Today } from "./today";
import { FEATURES } from "@/lib/features";

/** Keeps <html data-room> in step with what the home page shows (see ROOM_BOOT_SCRIPT). */
function markRoom(type: string | null) {
  if (type) document.documentElement.dataset.room = type;
  else delete document.documentElement.dataset.room;
}

/**
 * The home page: the quiz hero for someone who has not played yet, their character's room once
 * they have. The last result comes from this browser first; for a signed-in member the newest
 * quiz result in their account wins when it is newer (another phone, a cleared browser).
 *
 * Until the browser is read, both are rendered and CSS shows the right one (the boot script marks
 * <html data-room> before paint from the root layout), so the server page stays static and nothing
 * flashes.
 */
export function HomeView({
  hero,
  quotes,
  stories,
}: {
  hero: ReactNode;
  /** Every quote post (one per character): one a day for everybody. */
  quotes: ContentRow[];
  /** Every story (situation) post, without bodies: two a day from the visitor's character. */
  stories: ContentRow[];
}) {
  // undefined: not read yet; null: no result.
  const [type, setType] = useState<string | null | undefined>(undefined);
  const { user } = useAuth();

  useEffect(() => {
    const local = readQuizResult()?.type ?? null;
    setType(local);
    markRoom(local);
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    if (!supabase) return;
    let live = true;
    supabase
      .from("collect_events")
      .select("character_type, created_at")
      .eq("user_id", userId)
      .eq("kind", "quiz_result")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!live || !data) return;
        const at = Date.parse(data.created_at);
        const local = readQuizResult();
        if (local && local.at >= at) return;
        saveQuizResult(data.character_type, at);
        setType(data.character_type);
        markRoom(data.character_type);
      });
    return () => {
      live = false;
    };
  }, [userId]);

  const character = type ? getCharacter(type) : undefined;
  if (type === undefined) {
    return (
      <>
        <div className="home-hero">{hero}</div>
        {/* The empty meadow holds the screen for a returning player until their room is drawn. */}
        <div aria-hidden className="home-room-pending meadow -mt-16 min-h-dvh md:-mt-24" />
      </>
    );
  }
  // Same wrapper as above, so the hero is not remounted once the browser is read (a tap on the
  // lift's button in that moment would lose its ride).
  if (!character)
    return (
      <>
        <div className="home-hero">{hero}</div>
      </>
    );
  return <Room character={character} quotes={quotes} stories={stories} />;
}

/** The room and today's section. Rendered in the browser only, so the clock and date are the visitor's. */
function Room({
  character: c,
  quotes,
  stories,
}: {
  character: NonNullable<ReturnType<typeof getCharacter>>;
  quotes: ContentRow[];
  stories: ContentRow[];
}) {
  const lang = useLang();
  const today = useMemo(() => {
    const now = new Date();
    const day = bangkokDay(now);
    // Stories in the site's language first; the other language fills in for a character with
    // fewer than two.
    const own = stories
      .filter((p) => p.character_type === c.type)
      .sort((a, b) => Number(b.language === lang) - Number(a.language === lang) || a.id - b.id);
    const mine = own.filter((p) => p.language === lang);
    const sameLang = quotes.filter((p) => p.language === lang);
    return {
      greeting: greetingFor(c.type, now.getHours(), lang),
      quote: pickForDay(
        [...(sameLang.length ? sameLang : quotes)].sort((a, b) => a.id - b.id),
        day,
      )[0],
      stories: pickForDay(mine.length >= 2 ? mine : own, day, 2),
      date: now.toLocaleDateString(LOCALE[lang], {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "Asia/Bangkok",
      }),
    };
  }, [c.type, quotes, stories, lang]);

  return (
    <CoinsProvider>
      <CharacterRoom
        character={c}
        greeting={today.greeting}
        decor={FEATURES.coins ? <RoomItems /> : null}
      />
      <Today character={c} quote={today.quote} stories={today.stories} date={today.date} />
    </CoinsProvider>
  );
}
