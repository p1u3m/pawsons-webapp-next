"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { FinchNav, type FinchAccount, type FinchTabId } from "@/components/finch/finch-nav";
import { resolveFinchTheme } from "@/components/finch/finch-theme";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";
import { FINCH_BASE } from "./paths";

const HREFS: Record<FinchTabId, string> = {
  home: FINCH_BASE,
  characters: `${FINCH_BASE}/characters`,
  houses: `${FINCH_BASE}/houses`,
  contents: `${FINCH_BASE}/contents`,
  shop: `${FINCH_BASE}/shop`,
  account: `${FINCH_BASE}/account`,
};

export function FinchShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();
  const t = resolveFinchTheme(pathname, FINCH_BASE);
  const tab = t.tab;
  const theme = { bar: t.bar, page: t.page };
  const vars = {
    "--finch-page": theme.page,
    "--finch-bar": theme.bar,
    "--finch-soft": t.soft,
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
