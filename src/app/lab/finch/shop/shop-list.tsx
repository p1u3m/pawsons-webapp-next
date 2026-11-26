"use client";

import { useState } from "react";
import { Chibi, FinchChip, finchCard } from "@/components/finch/finch-ui";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { getCharacter } from "@/lib/data";
import { cn } from "@/lib/utils";

const KINDS = ["ทั้งหมด", "สติกเกอร์", "ตุ๊กตา", "การ์ด"] as const;

const PRODUCTS = [
  { name: "สติกเกอร์ Kumo", kind: "สติกเกอร์", type: "INFP", baht: 59 },
  { name: "ตุ๊กตา Penny", kind: "ตุ๊กตา", type: "ENFP", baht: 390 },
  { name: "การ์ด Luna", kind: "การ์ด", type: "INFJ", baht: 89 },
  { name: "สติกเกอร์ Caine", kind: "สติกเกอร์", type: "INTJ", baht: 59 },
  { name: "ตุ๊กตา Hanni", kind: "ตุ๊กตา", type: "ESFP", baht: 390 },
  { name: "การ์ด Henry", kind: "การ์ด", type: "ISTJ", baht: 89 },
];

export function ShopList() {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("ทั้งหมด");
  const [cart, setCart] = useState(0);
  const list = PRODUCTS.filter((p) => kind === "ทั้งหมด" || p.kind === kind);
  return (
    <>
      <button
        type="button"
        className="finch-press flex min-h-11 items-center gap-2 justify-self-end rounded-full bg-white px-4 text-body-sm font-bold text-ink shadow-(--finch-ledge-sm)"
      >
        <FluentEmoji name="shopping_cart" size={26} />
        ตะกร้า {cart}
      </button>
      <div className="finch-snap -mx-4 px-4" role="group" aria-label="ประเภทสินค้า">
        {KINDS.map((k) => (
          <FinchChip key={k} active={kind === k} onClick={() => setKind(k)}>
            {k}
          </FinchChip>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {list.map((p) => {
          const c = getCharacter(p.type)!;
          const t = HOUSE_THEMES[c.house.id];
          return (
            <li key={p.name}>
              <article className={cn(finchCard, "grid overflow-hidden")}>
                <div
                  style={{ backgroundColor: t.soft }}
                  className="grid aspect-square place-items-center"
                >
                  <Chibi type={p.type} size={116} />
                </div>
                <div className="grid gap-2 p-3">
                  <h2 className="text-body-sm font-bold">{p.name}</h2>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-body font-bold" style={{ color: t.bar }}>
                      ฿{p.baht}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCart((n) => n + 1)}
                      aria-label={`เพิ่ม ${p.name} ลงตะกร้า`}
                      style={{ backgroundColor: t.bar }}
                      className="finch-press min-h-11 rounded-full px-4 text-caption font-bold text-white shadow-(--finch-ledge-color)"
                    >
                      เพิ่ม
                    </button>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}
