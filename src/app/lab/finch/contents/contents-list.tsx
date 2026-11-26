"use client";

import { useState } from "react";
import { Chibi, FinchChip, finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { getCharacter } from "@/lib/data";
import { cn } from "@/lib/utils";

const CATEGORIES = ["ทั้งหมด", "สถานการณ์", "คำคม"] as const;

const POSTS = [
  { title: "เมื่อแผนพัง แต่ใจยังอยากลองต่อ", cat: "สถานการณ์", type: "INTJ", lang: "ไทย" },
  { title: "A little wonder goes a long way", cat: "คำคม", type: "INFP", lang: "English" },
  { title: "ทำไมเรื่องเล็กๆ ถึงทำให้ยิ้มได้", cat: "สถานการณ์", type: "ISFJ", lang: "ไทย" },
  { title: "ไอเดียใหม่มาตอนตีสาม", cat: "สถานการณ์", type: "ENTP", lang: "ไทย" },
  { title: "Let the day surprise you", cat: "คำคม", type: "ESFP", lang: "English" },
  { title: "วันที่อยากอยู่เงียบๆ ก็ไม่เป็นไร", cat: "สถานการณ์", type: "INFJ", lang: "ไทย" },
  { title: "ชวนเพื่อนไปที่ไหนสักแห่ง", cat: "คำคม", type: "ENFP", lang: "ไทย" },
  { title: "ค่อยๆ ไปก็ถึงเหมือนกัน", cat: "สถานการณ์", type: "ISTJ", lang: "ไทย" },
];

export function ContentsList() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("ทั้งหมด");
  const list = POSTS.filter((p) => cat === "ทั้งหมด" || p.cat === cat);
  return (
    <>
      <div className="finch-snap -mx-4 px-4" role="group" aria-label="หมวด">
        {CATEGORIES.map((c) => (
          <FinchChip key={c} active={cat === c} onClick={() => setCat(c)}>
            {c}
          </FinchChip>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {list.map((p) => {
          const c = getCharacter(p.type)!;
          const t = HOUSE_THEMES[c.house.id];
          return (
            <li key={p.title}>
              <article className={cn(finchCard, "grid overflow-hidden")}>
                <div
                  style={{ backgroundColor: t.soft }}
                  className="grid aspect-[4/5] place-items-center"
                >
                  <Chibi type={p.type} size={120} />
                </div>
                <div className="grid gap-1 p-3">
                  <h2 className="text-body-sm leading-snug font-bold">{p.title}</h2>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}
