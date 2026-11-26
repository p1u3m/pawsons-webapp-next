"use client";

import { useState } from "react";
import {
  FINCH_TABS,
  FINCH_THEMES,
  FinchNav,
  type FinchAccount,
  type FinchTabId,
} from "@/components/finch/finch-nav";
import { cn } from "@/lib/utils";

const ACCOUNTS: { key: string; label: string; value: FinchAccount }[] = [
  { key: "out", label: "ยังไม่ล็อกอิน", value: { state: "out" } },
  { key: "in", label: "ล็อกอินแล้ว", value: { state: "in", name: "Mango" } },
  { key: "loading", label: "กำลังโหลด", value: { state: "loading" } },
];

export function FinchNavLab() {
  const [active, setActive] = useState<FinchTabId>("home");
  const [accountKey, setAccountKey] = useState("out");
  const account = ACCOUNTS.find((a) => a.key === accountKey)!.value;
  const tab = FINCH_TABS.find((t) => t.id === active)!;

  return (
    <div
      className="min-h-dvh px-5 pt-24 pb-40 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: FINCH_THEMES[active].page }}
    >
      <div className="mx-auto grid max-w-xl gap-4">
        <section className="rounded-(--finch-r-card) bg-white/80 p-5 text-ink shadow-(--finch-ledge)">
          <h1 className="text-title font-bold">Finch nav lab</h1>
          <p className="mt-1 text-body-sm text-ink-soft">
            ลองกดแท็บด้านล่าง (มือถือ) หรือด้านบน (จอใหญ่) สีของแถบกับพื้นหลังเปลี่ยนตามหน้า
            หน้านี้ไม่กระทบเว็บหลัก
          </p>
          <p className="mt-3 text-body-sm">
            หน้าปัจจุบัน: <strong>{tab.label}</strong>
          </p>
        </section>

        <section className="rounded-(--finch-r-card) bg-white/80 p-5 text-ink shadow-(--finch-ledge)">
          <h2 className="text-body font-bold">สถานะบัญชี</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {ACCOUNTS.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={() => setAccountKey(a.key)}
                aria-pressed={a.key === accountKey}
                className={cn(
                  "min-h-11 rounded-full px-4 text-body-sm font-semibold",
                  a.key === accountKey ? "bg-ink text-white" : "bg-black/5 text-ink",
                )}
              >
                {a.label}
              </button>
            ))}
          </div>
        </section>

        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-24 rounded-(--finch-r-card) bg-white/60" />
        ))}
      </div>

      <FinchNav active={active} account={account} onSelect={setActive} />
    </div>
  );
}
