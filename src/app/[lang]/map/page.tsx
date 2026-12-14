import Image from "next/image";
import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { characterHref } from "@/components/character-ui";
import { Chibi, finchCard } from "@/components/finch/finch-ui";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { BannerCard, ChibiStill, kitButton } from "@/components/kit/kit";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { characters, houses, houseSigilSrc, houseText, type House } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { QUIZ_QUESTIONS } from "@/lib/quiz-config";
import { cn } from "@/lib/utils";

export const metadata = { title: "Map" };

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** The two letters every member of a house shares. */
const LETTERS: Record<House["id"], string> = {
  lavender: "NT",
  clover: "NF",
  "forget-me-not": "SJ",
  dandelion: "SP",
};

/**
 * The whole world on one screen: four houses two by two, four friends in each. A friend opens
 * their page, a house name opens the house. Under it, a short key to what the houses mean.
 * This page replaces the separate character and house lists.
 */
export default async function MapPage() {
  const { lang, tr } = await getT();
  return (
    <Page className="md:gap-10">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FluentEmoji name="world_map" size={36} outline={false} />
            {tr("แผนที่ pawsons", "The pawsons map")}
          </span>
        }
        lead={tr(
          "สี่บ้าน บ้านละสี่ตัว แตะเพื่อนเพื่อทำความรู้จัก หรือแตะชื่อบ้านเพื่อเข้าไปในบ้าน",
          "Four houses, four friends in each. Tap a friend to meet them, or a house name to step inside.",
        )}
      />

      <ul className="grid grid-cols-2 gap-3 md:gap-5">
        {houses.map((house, i) => {
          const theme = HOUSE_THEMES[house.id];
          const friends = characters.filter((c) => c.house.id === house.id);
          return (
            <li
              key={house.id}
              style={{ backgroundColor: theme.page }}
              className="grid min-w-0 content-start gap-2 rounded-(--finch-r-card) p-2 shadow-(--finch-ledge-sm) md:gap-4 md:p-4"
            >
              <Link
                href={`/houses/${house.id}`}
                className={cn(
                  "flex min-h-11 min-w-0 items-center gap-2 rounded-(--finch-r-tile) px-1.5 text-ink",
                  focus,
                )}
              >
                <Image
                  src={houseSigilSrc(house)}
                  alt=""
                  width={36}
                  height={36}
                  className="size-7 shrink-0 object-contain md:size-9"
                />
                <span
                  lang="en"
                  className="min-w-0 flex-1 text-body leading-tight font-bold md:text-lead"
                >
                  {house.name}
                </span>
                <CaretRightIcon size={16} weight="bold" aria-hidden="true" className="shrink-0" />
              </Link>
              <ul className="grid min-w-0 grid-cols-2 gap-1.5 md:gap-3">
                {friends.map((c) => (
                  <li key={c.type} className="min-w-0">
                    <Link
                      href={characterHref(c)}
                      className={cn(
                        "finch-press grid justify-items-center gap-0.5 rounded-(--finch-r-tile) bg-white/85 px-1 pt-1 pb-1.5 text-ink shadow-(--finch-ledge-sm)",
                        focus,
                      )}
                    >
                      <Chibi
                        type={c.type}
                        size={120}
                        priority={i < 2}
                        className="aspect-square h-auto w-full"
                      />
                      <span lang="en" className="max-w-full truncate text-caption font-bold">
                        {c.name}
                      </span>
                      <span
                        lang="en"
                        style={{ color: theme.bar }}
                        className="text-[11px] leading-none font-bold"
                      >
                        {c.type}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="map-key" className={cn(finchCard, "grid gap-4 p-5 md:p-6")}>
        <h2 id="map-key" className="text-title font-bold text-ink">
          {tr("สี่บ้านแบ่งกันยังไง", "How the four houses are split")}
        </h2>
        <p className="text-body text-ink-soft">
          {tr(
            "เพื่อนในบ้านเดียวกันมีตัวอักษรสองตัวเหมือนกัน คือวิธีมองโลกกับสิ่งที่ใช้ตัดสินใจ ส่วนอีกสองตัวคือสิ่งที่ทำให้แต่ละตัวต่างกัน",
            "Friends in one house share two letters: how they see the world and what they decide with. The other two letters are what makes each of them different.",
          )}
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {houses.map((house) => {
            const text = houseText(house, lang);
            return (
              <li key={house.id} className="flex items-start gap-3">
                <span
                  lang="en"
                  style={{ backgroundColor: HOUSE_THEMES[house.id].bar }}
                  className="grid h-8 min-w-11 shrink-0 place-items-center rounded-full px-2 text-body-sm font-bold text-white"
                >
                  {LETTERS[house.id]}
                </span>
                <span className="grid gap-0.5">
                  <span className="text-body font-bold text-ink">
                    <span lang="en">{house.name}</span> · {text.title}
                  </span>
                  <span className="text-body-sm text-ink-muted">{text.description}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <BannerCard
        title={tr("ยังไม่รู้ว่าอยู่บ้านไหน?", "Not sure which house is yours?")}
        titleId="map-quiz"
        text={tr(
          `ทำควิซ ${QUIZ_QUESTIONS.length} ข้อ แล้วพบเพื่อนของคุณ`,
          `Take the ${QUIZ_QUESTIONS.length}-question quiz and meet your friend.`,
        )}
        bigArt
        action={
          <Link href="/quiz" className={kitButton({ tone: "white", size: "sm" })}>
            {tr("เริ่มทำควิซ", "Take the quiz")}
          </Link>
        }
        art={<ChibiStill type="INFP" size={176} className="h-auto w-full" />}
      />
    </Page>
  );
}
