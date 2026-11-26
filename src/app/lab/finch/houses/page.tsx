import Image from "next/image";
import { FinchLinkCard, FinchTitle } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { houseEmblemSrc, houses } from "@/lib/data";
import { FINCH_BASE } from "../paths";

export default function FinchHouses() {
  return (
    <>
      <FinchTitle>บ้านทั้ง 4</FinchTitle>
      <ul className="grid gap-3 md:grid-cols-2">
        {houses.map((h) => {
          const t = HOUSE_THEMES[h.id];
          return (
            <li key={h.id}>
              <FinchLinkCard
                href={`${FINCH_BASE}/houses/${h.id}`}
                style={{ backgroundColor: t.soft }}
                className="flex items-center gap-4 p-4"
              >
                <Image
                  src={houseEmblemSrc(h)}
                  width={84}
                  height={120}
                  alt=""
                  className="shrink-0"
                />
                <span className="grid gap-1">
                  <span className="text-title font-bold">{h.name}</span>
                  <span className="text-body-sm">{h.thai}</span>
                </span>
              </FinchLinkCard>
            </li>
          );
        })}
      </ul>
    </>
  );
}
