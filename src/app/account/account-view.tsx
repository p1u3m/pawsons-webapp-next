"use client";

import Link from "next/link";
import { CaretRightIcon, SignOutIcon } from "@phosphor-icons/react";
import { FinchCard } from "@/components/finch/finch-ui";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { ChibiStill, kitButton } from "@/components/kit/kit";
import { Page, PageHeader, pageTitle } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";

const rowClass =
  "finch-press flex min-h-14 w-full items-center gap-3 px-4 text-left text-body font-bold text-ink";

function Row({
  emoji,
  label,
  href,
  onClick,
  children,
}: {
  emoji?: FluentEmojiName;
  label: string;
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  const inner = (
    <>
      {children ?? (emoji ? <FluentEmoji name={emoji} size={30} /> : null)}
      <span className="flex-1">{label}</span>
      <CaretRightIcon size={18} weight="bold" aria-hidden="true" className="text-ink-muted" />
    </>
  );
  return href ? (
    <Link href={href} className={rowClass}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={rowClass}>
      {inner}
    </button>
  );
}

/** One friend from each house, standing close together on their house colours. */
const FRIENDS = [
  { type: "INTJ", house: "lavender" },
  { type: "INFP", house: "clover" },
  { type: "ESFP", house: "dandelion" },
  { type: "ISFJ", house: "forget-me-not" },
] as const;

const PERKS: { emoji: FluentEmojiName; title: string; text: string }[] = [
  {
    emoji: "books",
    title: "สมุดสะสม",
    text: "อ่านเรื่องและทำควิซ แล้วเก็บของจากเพื่อนทั้ง 16 ตัว",
  },
  {
    emoji: "sparkles",
    title: "เหรียญทุกวัน",
    text: "แวะมาเช็กอินรับเหรียญ แลกของแต่งห้องให้เพื่อนของคุณ",
  },
  {
    emoji: "crystal_ball",
    title: "ผลควิซตามไปทุกเครื่อง",
    text: "เปิดจากมือถือหรือคอมก็เจอเพื่อนตัวเดิม",
  },
  {
    emoji: "package",
    title: "ออเดอร์ของคุณ",
    text: "ดูของที่สั่งและสถานะการจัดส่งได้ในที่เดียว",
  },
];

/** Signed out: an invitation to become friends, and what friends get. */
function Invitation() {
  return (
    <Page width="narrow" className="gap-6 md:gap-8">
      <section
        aria-labelledby="invite-title"
        className="grid justify-items-center gap-4 rounded-(--finch-r-card) bg-(--finch-card) px-5 pt-10 pb-8 text-center shadow-(--finch-ledge) md:px-10 md:pt-12 md:pb-10"
      >
        <ul aria-hidden="true" className="flex items-end justify-center">
          {FRIENDS.map((f, i) => (
            <li
              key={f.type}
              style={{ backgroundColor: HOUSE_THEMES[f.house].soft }}
              className={cn(
                "relative -mx-1.5 grid aspect-square place-items-end overflow-hidden rounded-full ring-4 ring-(--finch-card)",
                i === 1 || i === 2 ? "z-10 w-24 md:w-28" : "mb-3 w-18 md:w-22",
              )}
            >
              <ChibiStill type={f.type} size={120} className="h-auto w-[92%] translate-y-[6%]" />
            </li>
          ))}
        </ul>
        <h1 id="invite-title" className={cn(pageTitle, "pt-2")}>
          มาเป็นเพื่อนกันเถอะ
        </h1>
        <p className="max-w-[34ch] text-body text-ink-muted md:text-lead">
          เข้าสู่ระบบแล้วเพื่อน ๆ จะจำคุณได้ ของที่เก็บไว้ เหรียญ และออเดอร์
          จะอยู่กับคุณทุกครั้งที่แวะมา
        </p>
        <a
          href={`/auth/google?next=${encodeURIComponent("/account")}`}
          className={cn(kitButton(), "mt-2 w-full max-w-xs")}
        >
          เข้าสู่ระบบด้วย Google
        </a>
        <p className="text-caption text-ink-muted">
          ไม่ต้องตั้งรหัสผ่าน ใช้บัญชี Google ที่มีอยู่ได้เลย
        </p>
      </section>

      <section aria-labelledby="perks-title" className="grid gap-3">
        <h2 id="perks-title" className="px-1 text-lead font-bold text-ink">
          เป็นเพื่อนกันแล้วได้อะไร
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {PERKS.map((perk) => (
            <li
              key={perk.title}
              className="flex items-start gap-3 rounded-(--finch-r-card) bg-(--finch-card) p-4 shadow-(--finch-ledge)"
            >
              <FluentEmoji name={perk.emoji} size={40} className="shrink-0" />
              <span className="grid gap-0.5">
                <span className="text-body font-bold text-ink">{perk.title}</span>
                <span className="text-body-sm text-ink-muted">{perk.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

export function AccountView() {
  const auth = useAuth();

  if (auth.loading) {
    return (
      <Page width="narrow" className="md:gap-8">
        <FinchCard className="h-40 animate-pulse" aria-busy="true" />
      </Page>
    );
  }

  if (!auth.user) return <Invitation />;

  const name = displayName(auth.user);
  const picture = avatarUrl(auth.user);
  return (
    <Page width="narrow" className="gap-5 md:gap-6">
      <PageHeader title="บัญชีของฉัน" />
      <FinchCard className="flex items-center gap-4">
        <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-(--finch-soft) text-title font-bold">
          {picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={picture}
              alt=""
              referrerPolicy="no-referrer"
              className="size-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
          )}
        </span>
        <span className="grid min-w-0">
          <span className="truncate text-title font-bold">{name}</span>
          {auth.user.email ? (
            <span className="truncate text-body-sm text-ink/70">{auth.user.email}</span>
          ) : null}
        </span>
      </FinchCard>

      <ul className="divide-y divide-black/8 overflow-hidden rounded-(--finch-r-card) bg-(--finch-card) shadow-(--finch-ledge)">
        <li>
          <Row emoji="open_book" label="สมุดสะสม" href="/collectibles" />
        </li>
        <li>
          <Row emoji="bookmark" label="เรื่องที่บันทึกไว้" href="/account/saved" />
        </li>
        <li>
          <Row emoji="package" label="ออเดอร์ของฉัน" href="/shop/orders" />
        </li>
        {auth.isAdmin ? (
          <li>
            <Row emoji="gear" label="จัดการเว็บ" href="/admin" />
          </li>
        ) : null}
        <li>
          <Row label="ออกจากระบบ" onClick={auth.signOut}>
            <SignOutIcon size={26} weight="bold" aria-hidden="true" />
          </Row>
        </li>
      </ul>
    </Page>
  );
}
