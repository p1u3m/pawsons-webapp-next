"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CaretLeftIcon } from "@phosphor-icons/react";
import { floatingButton, floatingSpot } from "@/components/finch/finch-shared";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/**
 * The Navigation API lists only this tab's same-origin entries that sit next to each other, so
 * `canGoBack` is true exactly when the page before this one is a page of this site. Browsers
 * without it get false and the button keeps its fixed link.
 */
function appNavigation(): (EventTarget & { canGoBack: boolean }) | undefined {
  return (globalThis as { navigation?: EventTarget & { canGoBack: boolean } }).navigation;
}

function subscribe(onChange: () => void) {
  const nav = appNavigation();
  nav?.addEventListener("currententrychange", onChange);
  return () => nav?.removeEventListener("currententrychange", onChange);
}

const canGoBackInApp = () => appNavigation()?.canGoBack ?? false;

/**
 * The back button of a detail page: it floats beside the menu button and stays while the page
 * scrolls. Came from another page of the site: it goes back there, as the browser's back would,
 * so scroll and loaded lists come back too. Opened from outside (a shared link, a search, Stripe):
 * it goes to `href`, the page above this one. Modified clicks still open `href` in a new tab.
 */
export function BackButton({
  href,
  label,
  className,
}: {
  href: string;
  /** Names where `href` leads; used while there is no page of the site to go back to. */
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const goesBack = useSyncExternalStore(subscribe, canGoBackInApp, () => false);
  const { tr } = useT();
  const name = goesBack ? tr("ย้อนกลับ", "Back") : label;

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!canGoBackInApp()) return;
    e.preventDefault();
    router.back();
  };

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(floatingButton, floatingSpot.back, className)}
      aria-label={name}
      title={name}
    >
      <CaretLeftIcon size={26} weight="bold" aria-hidden="true" />
    </Link>
  );
}
