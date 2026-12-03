import type { ReactNode } from "react";
import { CheckIcon } from "@phosphor-icons/react/ssr";
import { T } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** One placeholder shape: flat, faint, one corner radius, laid out like the page. */
export function Bone({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block rounded-tile bg-ink/5", className)} />;
}

/** Wrapper that announces the loading state to screen readers. */
export function LoadingStatus({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" className={className}>
      {children}
      <span className="sr-only">
        <T th="กำลังโหลด…" en="Loading…" />
      </span>
    </div>
  );
}

/** Centered message for not-found, errors and empty lists. */
export function EmptyState({
  title,
  children,
  action,
  headingLevel = 1,
  icon,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Use 2 when the state sits inside a page that already has its own h1. */
  headingLevel?: 1 | 2;
  /** A small picture above the title, for a state that wants a mood (see `StatusBadge`). */
  icon?: ReactNode;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="wrap grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16 text-center">
      {icon}
      <Heading className="text-heading">{title}</Heading>
      {children ? <p className="max-w-[36ch] text-body">{children}</p> : null}
      {action}
    </section>
  );
}

/** A round badge for an EmptyState icon: a check on green when something went right. */
export function SuccessBadge() {
  return (
    <span
      data-testid="success-badge"
      aria-hidden="true"
      className="grid size-16 place-items-center rounded-full bg-green text-cream"
    >
      <CheckIcon size={36} weight="bold" />
    </span>
  );
}
