"use client";

import { useState } from "react";
import Link from "next/link";
import { Chibi, FinchChip, finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { characters, houses } from "@/lib/data";
import { cn } from "@/lib/utils";
import { FINCH_BASE } from "../paths";

export function CharacterGrid() {
  const [houseId, setHouseId] = useState<string>("all");
  const list = characters.filter((c) => houseId === "all" || c.house.id === houseId);
  return (
    <>
      <div className="finch-snap -mx-4 px-4" role="group" aria-label="กรองตามบ้าน">
        <FinchChip active={houseId === "all"} onClick={() => setHouseId("all")}>
          ทั้งหมด
        </FinchChip>
        {houses.map((h) => (
          <FinchChip key={h.id} active={houseId === h.id} onClick={() => setHouseId(h.id)}>
            {h.name}
          </FinchChip>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {list.map((c) => {
          const t = HOUSE_THEMES[c.house.id];
          return (
            <li key={c.type}>
              <Link
                href={`${FINCH_BASE}/characters/${c.type}`}
                style={{ backgroundColor: t.soft }}
                className={cn(
                  finchCard,
                  "finch-press grid justify-items-center gap-1 px-3 py-4 text-center",
                )}
              >
                <Chibi type={c.type} size={112} />
                <span className="text-body font-bold">{c.name}</span>
                <span
                  style={{ backgroundColor: t.bar }}
                  className="rounded-full px-2.5 text-caption font-bold text-white"
                >
                  {c.type}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
