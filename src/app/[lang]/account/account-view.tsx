"use client";

import Link from "next/link";
import { CaretRightIcon, SignOutIcon } from "@phosphor-icons/react";
import { FinchCard } from "@/components/finch/finch-ui";
import { FluentEmoji, type FluentEmojiName } from "@/components/finch/fluent-emoji";
import { SignInPanel } from "@/components/finch/sign-in-picker";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { useT } from "@/lib/i18n/client";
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

/**
 * Signed out, for visitors who come straight to /account (every visitor on a computer): the logo,
 * a welcome and the Google button in the middle of the page.
 */
function Invitation() {
  return (
    <Page width="narrow" className="min-h-[60dvh] max-w-md content-center md:max-w-md">
      <SignInPanel titleId="invite-title" next="/account" />
    </Page>
  );
}

export function AccountView() {
  const auth = useAuth();
  const { lang, tr } = useT();

  if (auth.loading) {
    return (
      <Page width="narrow" className="md:gap-8">
        <FinchCard className="h-40 animate-pulse" aria-busy="true" />
      </Page>
    );
  }

  if (!auth.user) return <Invitation />;

  const name = displayName(auth.user, lang);
  const picture = avatarUrl(auth.user);
  return (
    <Page width="narrow" className="gap-5 md:gap-6">
      <PageHeader title={tr("บัญชีของฉัน", "My account")} />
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
          <Row emoji="package" label={tr("ออเดอร์ของฉัน", "My orders")} href="/shop/orders" />
        </li>
        {auth.isAdmin ? (
          <li>
            <Row emoji="gear" label={tr("จัดการเว็บ", "Manage site")} href="/admin" />
          </li>
        ) : null}
        <li>
          <Row label={tr("ออกจากระบบ", "Sign out")} onClick={auth.signOut}>
            <SignOutIcon size={26} weight="bold" aria-hidden="true" />
          </Row>
        </li>
      </ul>
    </Page>
  );
}
