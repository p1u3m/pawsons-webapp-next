import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One placeholder shape: flat, faint, one corner radius, laid out like the page. */
export function Bone({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block rounded-tile bg-ink/5", className)}
    />
  );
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
    <div role="status" aria-label="กำลังโหลด" className={className}>
      {children}
      <span className="sr-only">กำลังโหลด…</span>
    </div>
  );
}

/** Centered message for not-found, errors and empty lists. */
export function EmptyState({
  title,
  children,
  action,
  headingLevel = 1,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Use 2 when the state sits inside a page that already has its own h1. */
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="wrap grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16 text-center">
      <Heading className="text-heading">{title}</Heading>
      {children ? <p className="max-w-[36ch] text-body">{children}</p> : null}
      {action}
    </section>
  );
}
