import type { ReactNode } from "react";
import Link from "next/link";
import { CaretLeftIcon } from "@phosphor-icons/react/ssr";

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-h-11 w-fit items-center gap-1 rounded-tile text-body-sm text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
    >
      <CaretLeftIcon aria-hidden="true" /> {children}
    </Link>
  );
}
