"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** /admin has its own shell: the site's bars and footer stay out. */
export function isAdminPath(pathname: string | null): boolean {
  return pathname === "/admin" || Boolean(pathname?.startsWith("/admin/"));
}

export function HideOnAdmin({ children }: { children: ReactNode }) {
  return isAdminPath(usePathname()) ? null : children;
}

/** The home page is one screen (the quiz hero or the character room): the footer stays out. */
export function HideOnHome({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? null : children;
}
