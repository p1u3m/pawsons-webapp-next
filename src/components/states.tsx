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
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="wrap grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16 text-center">
      <h1 className="text-heading">{title}</h1>
      {children ? <p className="max-w-[36ch] text-body">{children}</p> : null}
      {action}
    </section>
  );
}
