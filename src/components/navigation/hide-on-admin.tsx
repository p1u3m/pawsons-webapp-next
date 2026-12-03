"use client";

import type { ReactNode } from "react";
import { usePagePath } from "@/lib/i18n/client";

/** /admin has its own shell: the site's bars and footer stay out. */
export function isAdminPath(pathname: string | null): boolean {
  return pathname === "/admin" || Boolean(pathname?.startsWith("/admin/"));
}

export function HideOnAdmin({ children }: { children: ReactNode }) {
  return isAdminPath(usePagePath()) ? null : children;
}

/** The home page is one screen (the quiz hero or the character room): the footer stays out. */
export function HideOnHome({ children }: { children: ReactNode }) {
  return usePagePath() === "/" ? null : children;
}
