"use client";

import Link from "next/link";
import { CaretRightIcon, SignOutIcon } from "@phosphor-icons/react";
import { Chibi, FinchCard, FinchTitle, finchButton } from "@/components/finch/finch-ui";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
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

export function AccountView() {
  const auth = useAuth();

  if (auth.loading) {
    return (
      <div className="wrap grid max-w-xl gap-4 pt-6 pb-16">
        <FinchCard className="h-40 animate-pulse" aria-busy="true" />
      </div>
    );
  }

  if (!auth.user) {
    return (
      <div className="wrap grid max-w-xl gap-4 pt-6 pb-16">
        <FinchTitle>บัญชี</FinchTitle>
        <FinchCard className="grid justify-items-center gap-3 text-center">
          <Chibi type="INFP" size={140} />
          <h2 className="text-lead font-bold">ยังไม่ได้เข้าสู่ระบบ</h2>
          <p className="text-body-sm text-ink/70">เข้าสู่ระบบด้วย Google เพื่อดูออเดอร์ของคุณ</p>
          <a
            href={`/auth/google?next=${encodeURIComponent("/account")}`}
            className={finchButton("accent")}
          >
            เข้าสู่ระบบ
          </a>
        </FinchCard>
      </div>
    );
  }

  const name = displayName(auth.user);
  const picture = avatarUrl(auth.user);
  return (
    <div className="wrap grid max-w-xl gap-4 pt-6 pb-16">
      <FinchTitle>บัญชี</FinchTitle>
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
    </div>
  );
}
