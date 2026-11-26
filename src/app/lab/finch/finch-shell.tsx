"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import {
  FINCH_THEMES,
  FinchNav,
  type FinchAccount,
  type FinchTabId,
} from "@/components/finch/finch-nav";
import { HOUSE_THEMES, type HouseId } from "@/components/finch/finch-shared";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";
import { getCharacter, houses } from "@/lib/data";
import { FINCH_BASE } from "./paths";

const HREFS: Record<FinchTabId, string> = {
  home: FINCH_BASE,
  characters: `${FINCH_BASE}/characters`,
  houses: `${FINCH_BASE}/houses`,
  contents: `${FINCH_BASE}/contents`,
  shop: `${FINCH_BASE}/shop`,
  account: `${FINCH_BASE}/account`,
};

/** Which section a path belongs to, and which house (if any) colours the page. */
function readPath(pathname: string): { tab: FinchTabId; house: HouseId | null } {
  const [section, id] = pathname.slice(FINCH_BASE.length).split("/").filter(Boolean);
  if (section === "characters") {
    return { tab: "characters", house: (id && getCharacter(id)?.house.id) || null };
  }
  if (section === "houses") {
    return { tab: "houses", house: houses.find((h) => h.id === id)?.id ?? null };
  }
  if (section === "contents" || section === "shop" || section === "account") {
    return { tab: section, house: null };
  }
  return { tab: "home", house: null };
}

export function FinchShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();
  const { tab, house } = readPath(pathname);

  const base = FINCH_THEMES[tab];
  const h = house ? HOUSE_THEMES[house] : null;
  const theme = h ? { bar: h.bar, page: h.page } : base;
  const vars = {
    "--finch-page": theme.page,
    "--finch-bar": theme.bar,
    "--finch-soft": h?.soft ?? "#ffffff",
  } as CSSProperties;

  const account: FinchAccount = auth.loading
    ? { state: "loading" }
    : auth.user
      ? { state: "in", name: displayName(auth.user), picture: avatarUrl(auth.user) }
      : { state: "out" };

  return (
    <div
      style={vars}
      className="finch min-h-dvh bg-(--finch-page) px-4 pt-20 pb-32 transition-colors duration-300 motion-reduce:transition-none md:pt-28"
    >
      <div className="mx-auto grid max-w-xl gap-4 md:max-w-4xl">{children}</div>
      <FinchNav active={tab} account={account} theme={theme} hrefs={HREFS} />
    </div>
  );
}
