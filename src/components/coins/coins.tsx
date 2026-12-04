"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CoinIcon, PawPrintIcon } from "@phosphor-icons/react";
import { finchCard } from "@/components/finch/finch-ui";
import { FLUENT_EMOJI, FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { kitButton, Notice } from "@/components/kit/kit";
import { useAuth } from "@/lib/auth/use-auth";
import { bangkokDay } from "@/lib/daily";
import { useT } from "@/lib/i18n/client";
import { LOCALE, pick } from "@/lib/i18n/lang";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Status = { balance: number; streak: number; checked_today: boolean; week: string[] };
export type Item = {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  price: number;
};
type Coins = {
  /** null while loading or for a visitor. */
  status: Status | null;
  items: Item[];
  /** Item id to whether it stands in the room. */
  owned: Map<string, boolean>;
  signedIn: boolean;
  loading: boolean;
  busy: boolean;
  message: { tone: "success" | "danger"; text: string } | null;
  checkin(): Promise<void>;
  buy(id: string): Promise<void>;
  setPlaced(id: string, placed: boolean): Promise<void>;
};

const CoinsContext = createContext<Coins | null>(null);

export function useCoins() {
  const coins = useContext(CoinsContext);
  if (!coins) throw new Error("useCoins needs <CoinsProvider>");
  return coins;
}

/** Days of the streak that earn the bonus; the database decides the bonus itself. */
const BONUS_EVERY = 7;

export function emojiName(icon: string): FluentEmojiName {
  return (FLUENT_EMOJI as readonly string[]).includes(icon) ? (icon as FluentEmojiName) : "star";
}

/** YYYY-MM-DD for a Bangkok day number (see bangkokDay). */
function isoDay(day: number) {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

/**
 * Paw coins: today's check-in, the balance, the items to swap coins for and what the member owns.
 * Every number comes from the database (coin_status, coin_checkin, coin_buy); the member only
 * changes whether an owned item stands in the room (member_items.placed).
 */
export function CoinsProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [status, setStatus] = useState<Status | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [owned, setOwned] = useState<Map<string, boolean>>(new Map());
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Coins["message"]>(null);
  const userId = user?.id;
  const { lang, tr } = useT();

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    supabase
      .from("coin_items")
      .select("id, name, name_en, description, description_en, icon, price")
      .eq("active", true)
      .order("sort")
      .then(({ data }) => {
        if (!live || !data) return;
        // Names in the site's language: Thai when an item has no English name.
        setItems(
          data.map(({ name_en, description_en, ...item }) => ({
            ...item,
            name: pick(lang, item.name, name_en),
            description: pick(lang, item.description, description_en),
          })),
        );
      });
    return () => {
      live = false;
    };
  }, [supabase, lang]);

  useEffect(() => {
    if (!supabase || !userId) return;
    let live = true;
    Promise.all([
      supabase.rpc("coin_status"),
      supabase.from("member_items").select("item_id, placed").eq("user_id", userId),
    ]).then(([s, m]) => {
      if (!live) return;
      setStatus(s.data?.[0] ?? null);
      setOwned(new Map((m.data ?? []).map((r) => [r.item_id, r.placed])));
      setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, [supabase, userId]);

  const checkin = useCallback(async () => {
    if (!supabase) return;
    setBusy(true);
    setMessage(null);
    const { data, error } = await supabase.rpc("coin_checkin");
    const row = data?.[0];
    if (error || !row) {
      setMessage({
        tone: "danger",
        text: tr("เช็กอินไม่สำเร็จ ลองใหม่อีกครั้งนะ", "Check-in did not work. Please try again."),
      });
    } else {
      const today = isoDay(bangkokDay());
      setStatus((s) => ({
        balance: row.balance,
        streak: row.streak,
        checked_today: true,
        week: s && !s.week.includes(today) ? [...s.week, today] : (s?.week ?? [today]),
      }));
      setMessage({
        tone: "success",
        text:
          row.bonus > 0
            ? tr(
                `ได้ 1 เหรียญ และโบนัสครบ ${BONUS_EVERY} วันอีก ${row.bonus} เหรียญ!`,
                `You got 1 coin, plus a ${BONUS_EVERY}-day bonus of ${row.bonus} coins!`,
              )
            : row.added > 0
              ? tr("ได้ 1 เหรียญ พรุ่งนี้มาใหม่นะ", "You got 1 coin. See you tomorrow!")
              : tr(
                  "วันนี้รับไปแล้ว พรุ่งนี้มาใหม่นะ",
                  "Already collected today. See you tomorrow!",
                ),
      });
    }
    setBusy(false);
  }, [supabase, tr]);

  const buy = useCallback(
    async (id: string) => {
      if (!supabase) return;
      setBusy(true);
      setMessage(null);
      const { data, error } = await supabase.rpc("coin_buy", { item: id });
      const name = items.find((i) => i.id === id)?.name ?? tr("ของ", "item");
      if (error || !data?.[0]) {
        setMessage({
          tone: "danger",
          text:
            error?.message === "not enough coins"
              ? tr(
                  "เหรียญยังไม่พอ เช็กอินทุกวันเพื่อเก็บเพิ่มนะ",
                  "Not enough coins yet. Check in every day to collect more.",
                )
              : tr(
                  `แลก${name}ไม่สำเร็จ ลองใหม่อีกครั้งนะ`,
                  `Could not get the ${name}. Please try again.`,
                ),
        });
      } else {
        const balance = data[0].balance;
        setStatus((s) => (s ? { ...s, balance } : s));
        setOwned((o) => new Map(o).set(id, true));
        setMessage({
          tone: "success",
          text: tr(
            `ได้${name}แล้ว วางไว้ในห้องให้แล้ว`,
            `You got the ${name}. It is in your room now.`,
          ),
        });
      }
      setBusy(false);
    },
    [supabase, items, tr],
  );

  const setPlaced = useCallback(
    async (id: string, placed: boolean) => {
      if (!supabase || !userId) return;
      setOwned((o) => new Map(o).set(id, placed));
      const { error } = await supabase
        .from("member_items")
        .update({ placed })
        .eq("user_id", userId)
        .eq("item_id", id);
      if (error) {
        setOwned((o) => new Map(o).set(id, !placed));
        setMessage({
          tone: "danger",
          text: tr("บันทึกไม่สำเร็จ ลองใหม่อีกครั้งนะ", "Could not save. Please try again."),
        });
      }
    },
    [supabase, userId, tr],
  );

  const signedIn = Boolean(userId);
  const value: Coins = {
    status: signedIn ? status : null,
    items,
    owned: signedIn ? owned : new Map(),
    signedIn,
    loading: authLoading || (signedIn && !loaded),
    busy,
    message,
    checkin,
    buy,
    setPlaced,
  };
  return <CoinsContext.Provider value={value}>{children}</CoinsContext.Provider>;
}

/** Where bought items stand on the meadow, by their place in the shop. */
const SPOTS = [
  "bottom-[14%] left-[8%]",
  "bottom-[20%] right-[10%]",
  "bottom-[9%] right-[30%]",
  "bottom-[24%] left-[22%]",
  "bottom-[30%] right-[3%]",
  "top-[16%] left-[38%]",
];

/** The member's items that are placed, standing around the character in the room. */
export function RoomItems() {
  const { items, owned } = useCoins();
  return (
    <>
      {items.map((item, i) =>
        owned.get(item.id) ? (
          <span
            key={item.id}
            data-room-item={item.id}
            title={item.name}
            className={cn("absolute z-0", SPOTS[i % SPOTS.length])}
          >
            <FluentEmoji name={emojiName(item.icon)} size={56} className="size-12 md:size-16" />
          </span>
        ) : null,
      )}
    </>
  );
}

/** Seven paw stamps (the last seven Bangkok days), the balance and today's button. */
export function CheckinCard() {
  const { status, signedIn, loading, busy, checkin, message } = useCoins();
  const { lang, tr } = useT();
  if (loading) return <div aria-hidden className={cn(finchCard, "h-40 animate-pulse")} />;
  if (!signedIn || !status) {
    return (
      // A preview of the member card: the same seven empty stamps, so a visitor sees what waits.
      <div className={cn(finchCard, "grid gap-4 p-5")}>
        <p className="flex items-center gap-2 text-lead font-bold text-ink">
          <CoinIcon size={28} weight="fill" aria-hidden className="shrink-0 text-amber-500" />
          {tr("เช็กอินทุกวัน รับวันละ 1 เหรียญ", "Check in every day for 1 coin a day")}
        </p>
        <ol aria-hidden className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, i) => (
            <li
              key={i}
              className="grid aspect-square w-full max-w-11 place-items-center justify-self-center rounded-full border-2 border-dashed border-line-strong"
            >
              {i === 6 ? (
                <PawPrintIcon size={20} weight="fill" className="text-(--finch-bar) opacity-30" />
              ) : null}
            </li>
          ))}
        </ol>
        <p className="text-body-sm text-ink-muted">
          {tr(
            `เข้าสู่ระบบแล้วมาทักทายกันทุกวัน ครบ ${BONUS_EVERY} วันติดได้โบนัส เอาเหรียญไปแลกของแต่งห้อง`,
            `Sign in and say hi every day. ${BONUS_EVERY} days in a row earns a bonus. Trade coins for things for your room.`,
          )}
        </p>
      </div>
    );
  }
  const today = bangkokDay();
  const days = Array.from({ length: 7 }, (_, i) => today - 6 + i);
  return (
    <div className={cn(finchCard, "grid gap-4 p-5")}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-title font-bold text-ink">
          <CoinIcon size={28} weight="fill" aria-hidden className="text-amber-500" />
          <span>
            <span data-testid="coin-balance">{status.balance}</span>{" "}
            {tr("เหรียญ", status.balance === 1 ? "coin" : "coins")}
          </span>
        </p>
        <p className="text-body-sm text-ink-muted">
          {tr(`ติดกัน ${status.streak} วัน`, `${status.streak}-day streak`)}
        </p>
      </div>
      <ol
        aria-label={tr("เช็กอิน 7 วันล่าสุด", "Check-ins, last 7 days")}
        className="grid grid-cols-7 gap-1.5"
      >
        {days.map((d) => {
          const done = status.week.includes(isoDay(d));
          const label = new Date(d * 86_400_000).toLocaleDateString(LOCALE[lang], {
            weekday: "narrow",
            timeZone: "UTC",
          });
          return (
            <li
              key={d}
              aria-label={`${label} ${done ? tr("เช็กอินแล้ว", "checked in") : tr("ยังไม่ได้เช็กอิน", "not checked in")}`}
              className="grid justify-items-center gap-1"
            >
              <span
                className={cn(
                  "grid aspect-square w-full max-w-11 place-items-center rounded-full",
                  done ? "bg-(--finch-bar)/15" : "border-2 border-dashed border-line",
                  d === today && "ring-2 ring-(--finch-bar) ring-offset-2",
                )}
              >
                {done ? (
                  <PawPrintIcon
                    size={24}
                    weight="fill"
                    aria-hidden
                    className="text-(--finch-bar)"
                  />
                ) : null}
              </span>
              <span aria-hidden className="text-caption text-ink-muted">
                {label}
              </span>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={checkin}
        disabled={busy || status.checked_today}
        className={cn(kitButton(), "w-full disabled:opacity-60")}
      >
        {status.checked_today
          ? tr("รับเหรียญวันนี้แล้ว", "Collected today")
          : tr("รับเหรียญวันนี้", "Collect today's coin")}
      </button>
      {message ? (
        <Notice tone={message.tone} announce>
          {message.text}
        </Notice>
      ) : null}
      <CoinGoal />
    </div>
  );
}

/**
 * The next room decoration within reach: the cheapest one the member does not own yet, with how
 * many coins are left to go, or a nudge to trade once they have enough. Leads to the coin shop.
 */
function CoinGoal() {
  const { status, items, owned } = useCoins();
  const { tr } = useT();
  if (!status) return null;
  const next = items.filter((i) => !owned.has(i.id)).sort((a, b) => a.price - b.price)[0];
  const linkClass = cn(
    "flex min-h-14 items-center gap-3 rounded-(--finch-r-tile) bg-paper-soft p-3 text-ink",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
  );
  if (!next) {
    return (
      <Link href="/shop/coins" className={cn(linkClass, "justify-center text-body-sm font-bold")}>
        {tr("ดูของแต่งห้องของคุณ", "See your room decorations")}
      </Link>
    );
  }
  const left = Math.max(0, next.price - status.balance);
  const pct = Math.min(100, (status.balance / Math.max(1, next.price)) * 100);
  return (
    <Link href="/shop/coins" className={linkClass}>
      <FluentEmoji name={emojiName(next.icon)} size={40} className="shrink-0" />
      <span className="grid min-w-0 flex-1 gap-1.5">
        <span className="text-body-sm font-bold">
          {left === 0
            ? tr(`แลก${next.name}ได้แล้ว!`, `You can get the ${next.name} now!`)
            : tr(
                `อีก ${left} เหรียญ แลก${next.name}ได้`,
                `${left} more ${left === 1 ? "coin" : "coins"} for the ${next.name}`,
              )}
        </span>
        <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-white">
          <span className="block h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
        </span>
      </span>
    </Link>
  );
}

/** What the member owns, each with a switch to put it in the room or take it out. */
export function MyItems() {
  const { items, owned, setPlaced, message } = useCoins();
  const { tr } = useT();
  const mine = items.filter((i) => owned.has(i.id));
  if (mine.length === 0) {
    return (
      <div className={cn(finchCard, "grid justify-items-center gap-3 p-6 text-center")}>
        <p className="text-body text-ink">{tr("ยังไม่มีของแต่งห้อง", "No room decorations yet")}</p>
        <Link href="/shop/coins" className={kitButton()}>
          {tr("ไปแลกของ", "Get some")}
        </Link>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      {message ? (
        <Notice tone={message.tone} announce>
          {message.text}
        </Notice>
      ) : null}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mine.map((item) => {
          const placed = owned.get(item.id) ?? false;
          return (
            <li
              key={item.id}
              className={cn(finchCard, "grid justify-items-center gap-2 p-4 text-center")}
            >
              <FluentEmoji
                name={emojiName(item.icon)}
                size={56}
                className={cn(!placed && "opacity-40")}
              />
              <span className="text-body font-bold text-ink">{item.name}</span>
              <button
                type="button"
                aria-pressed={placed}
                aria-label={tr(`วาง${item.name}ในห้อง`, `Put the ${item.name} in the room`)}
                onClick={() => setPlaced(item.id, !placed)}
                className={cn(
                  kitButton({ tone: placed ? "primary" : "outline", size: "sm" }),
                  "mt-auto",
                )}
              >
                {placed ? tr("อยู่ในห้อง", "In the room") : tr("เก็บไว้", "Stored")}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
