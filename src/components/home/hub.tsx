"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react";
import { useCoins } from "@/components/coins/coins";
import { finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { ChibiStill } from "@/components/kit/kit";
import { sectionLink } from "@/components/layout/page-layout";
import { useAuth } from "@/lib/auth/use-auth";
import { bangkokDay } from "@/lib/daily";
import type { Character } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import type { ContentRow } from "@/lib/posts";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export type MemberHub =
  { status: "guest" } | { status: "loading" } | { status: "ready"; readToday: Set<number> };

/** YYYY-MM-DD of today in Bangkok, the `day` the database writes on read events. */
function todayIso() {
  return new Date(bangkokDay() * 86_400_000).toISOString().slice(0, 10);
}

/**
 * What the home page needs to know about the signed-in member: which posts they read today (for
 * the missions). Row security keeps the read to their own events.
 */
export function useMemberHub(): MemberHub {
  const { user, loading } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const userId = user?.id;
  const [readToday, setReadToday] = useState<Set<number> | null>(null);

  useEffect(() => {
    if (!supabase || !userId) return;
    let live = true;
    supabase
      .from("collect_events")
      .select("content_id")
      .eq("user_id", userId)
      .eq("kind", "read")
      .eq("day", todayIso())
      .then(({ data }) => {
        if (!live) return;
        setReadToday(new Set((data ?? []).flatMap((r) => (r.content_id ? [r.content_id] : []))));
      });
    return () => {
      live = false;
    };
  }, [supabase, userId]);

  if (!supabase || (!loading && !userId)) return { status: "guest" };
  if (!readToday) return { status: "loading" };
  return { status: "ready", readToday };
}

/** A block's title, with an optional "see all" link on the right. */
export function HubHeading({
  children,
  href,
  more,
}: {
  children: React.ReactNode;
  href?: string;
  more?: string;
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 px-1">
      <h3 className="text-lead font-bold text-ink">{children}</h3>
      {href && more ? (
        <Link href={href} className={cn(sectionLink, "-mr-2")}>
          {more} <CaretRightIcon size={16} weight="bold" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

/* Today's missions --------------------------------------------------------------------------- */

function Mission({
  done,
  emoji,
  title,
  hint,
  action,
}: {
  done: boolean;
  emoji: FluentEmojiName;
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  const { tr } = useT();
  return (
    <li className="flex min-h-14 items-center gap-3">
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full",
          done ? "bg-(--finch-bar) text-white" : "bg-paper-soft",
        )}
      >
        {done ? (
          <CheckIcon size={22} weight="bold" aria-hidden />
        ) : (
          <FluentEmoji name={emoji} size={26} outline={false} />
        )}
      </span>
      <span className="grid min-w-0 flex-1">
        <span
          className={cn(
            "text-body font-bold text-ink",
            done && "text-ink-muted line-through decoration-2",
          )}
        >
          {title}
          {done ? <span className="sr-only">{tr(" (เสร็จแล้ว)", " (done)")}</span> : null}
        </span>
        {hint ? <span className="text-body-sm text-ink-muted">{hint}</span> : null}
      </span>
      {done ? null : action}
    </li>
  );
}

const missionButton = cn(
  "inline-flex min-h-11 shrink-0 items-center rounded-full bg-(--finch-bar) px-4 text-body-sm font-bold text-white disabled:opacity-60",
  focus,
);

/**
 * Three small things to do each day: take today's coin, read the quote and read the character's
 * two stories. Each ticks itself once the database has it (check-in, read events).
 */
export function DailyMissions({
  character: c,
  hub,
  quote,
  stories,
}: {
  character: Character;
  hub: MemberHub;
  quote: ContentRow | undefined;
  stories: ContentRow[];
}) {
  const { tr } = useT();
  const coins = useCoins();
  if (hub.status === "guest") return null;
  if (hub.status === "loading" || coins.loading) {
    return <div aria-hidden className={cn(finchCard, "h-56 animate-pulse")} />;
  }
  const read = (p: ContentRow) => hub.readToday.has(p.id);
  const readStories = stories.filter(read).length;
  const nextStory = stories.find((p) => !read(p));
  const tasks = [
    Boolean(coins.status?.checked_today),
    ...(quote ? [read(quote)] : []),
    ...(stories.length ? [readStories === stories.length] : []),
  ];
  const done = tasks.filter(Boolean).length;
  const all = done === tasks.length;
  const t = HOUSE_THEMES[c.house.id];

  return (
    <div className={cn(finchCard, "grid content-start gap-3 p-5")}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-body-sm text-ink-muted">
          {all
            ? tr("ครบแล้ววันนี้ พรุ่งนี้มาใหม่นะ", "All done today. See you tomorrow!")
            : tr("ทำให้ครบเพื่อเก็บของสะสมเร็วขึ้น", "Finish them to fill your book faster.")}
        </p>
        <span
          style={{ backgroundColor: t.soft, color: t.bar }}
          className="shrink-0 rounded-full px-3 py-1 text-body-sm font-bold"
        >
          {done}/{tasks.length}
        </span>
      </div>
      {/* One segment per task, filled in the house colour as each is done. */}
      <div aria-hidden className="flex gap-1.5">
        {tasks.map((d, i) => (
          <span
            key={i}
            className={cn("h-2 flex-1 rounded-full", d ? "bg-(--finch-bar)" : "bg-paper-soft")}
          />
        ))}
      </div>
      <ul className="grid gap-1">
        <Mission
          done={Boolean(coins.status?.checked_today)}
          emoji="tear-off_calendar"
          title={tr("เช็กอินรับเหรียญ", "Check in for a coin")}
          action={
            <button
              type="button"
              onClick={coins.checkin}
              disabled={coins.busy}
              className={missionButton}
            >
              {tr("รับเลย", "Collect")}
            </button>
          }
        />
        {quote ? (
          <Mission
            done={read(quote)}
            emoji="speech_balloon"
            title={tr("อ่านคำคมประจำวัน", "Read the quote of the day")}
            action={
              <Link href={`/contents/${quote.id}`} className={missionButton}>
                {tr("อ่าน", "Read")}
              </Link>
            }
          />
        ) : null}
        {stories.length ? (
          <Mission
            done={readStories === stories.length}
            emoji="open_book"
            title={tr(`อ่านเรื่องเล่าจาก ${c.name}`, `Read ${c.name}'s stories`)}
            hint={tr(
              `อ่านแล้ว ${readStories} จาก ${stories.length} เรื่อง`,
              `${readStories} of ${stories.length} read`,
            )}
            action={
              nextStory ? (
                <Link href={`/contents/${nextStory.id}`} className={missionButton}>
                  {tr("อ่าน", "Read")}
                </Link>
              ) : null
            }
          />
        ) : null}
      </ul>
      {all ? (
        <div
          style={{ backgroundColor: t.soft }}
          className="flex items-center gap-3 rounded-(--finch-r-tile) p-3"
        >
          <ChibiStill type={c.type} size={56} className="size-14 shrink-0" />
          <p className="text-body-sm font-bold text-ink">
            {tr(`${c.name} ดีใจที่เจอคุณทุกวันเลย`, `${c.name} is happy to see you every day.`)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
