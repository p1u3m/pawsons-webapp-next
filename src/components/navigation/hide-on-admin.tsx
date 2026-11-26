"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** /admin has its own shell, and /lab pages are sandboxes: the site's bars and footer stay out. */
export function isAdminPath(pathname: string | null): boolean {
  return (
    pathname === "/admin" ||
    Boolean(pathname?.startsWith("/admin/")) ||
    pathname === "/lab" ||
    Boolean(pathname?.startsWith("/lab/"))
  );
}

export function HideOnAdmin({ children }: { children: ReactNode }) {
  return isAdminPath(usePathname()) ? null : children;
}
