import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { characterHref } from "@/components/character-ui";
import { ArrowRightIcon, ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
import { FinchPage } from "@/components/finch/finch-ui";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { MenuCard, kitButton } from "@/components/kit/kit";
import { SaveResultPrompt } from "@/components/quiz/save-result-prompt";
import { houseVars } from "@/components/tiles";
import { characterText, characters, getCharacter } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return characters.map((c) => ({ type: c.type.toLowerCase() }));
}

// Unknown types are a real 404 (not a 200 page that says "not found").
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  return { title: c ? `${c.name} · ${c.type}` : "Results" };
}

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const c = getCharacter((await params).type);
  if (!c) notFound();
  const { lang, tr } = await getT();
  const text = characterText(c, lang);
  const mates = characters.filter((m) => m.house.id === c.house.id && m !== c).map((m) => m.name);
  const matesList = `${mates.slice(0, -1).join(", ")} ${tr("และ", "and")} ${mates.at(-1)}`;

  return (
    // The shell wears the character's house colours on this page (resolveFinchTheme).
    <FinchPage className="max-w-xl md:max-w-4xl">
      {/* The cheer: the friend, who they are, and the two things to do next. */}
      <section
        aria-labelledby="result-title"
        style={houseVars(c.house)}
        className="pattern-tile grid justify-items-center gap-1 overflow-hidden rounded-(--finch-r-card) px-5 pt-7 pb-6 text-center shadow-(--finch-ledge) md:gap-2 md:px-16 md:pt-12 md:pb-14"
      >
        <p
          lang="en"
          className="text-caption font-bold tracking-[0.16em] text-(--house-ink) uppercase"
        >
          {c.house.name} House
        </p>
        <div className="relative grid size-62 place-items-center md:size-80">
          <div aria-hidden className="absolute inset-5 rounded-full bg-white/80 md:inset-6" />
          <Image
            src={c.image}
            alt={`${c.name} · ${c.type}`}
            width={480}
            height={480}
            preload
            className="relative size-[94%] object-contain"
          />
          <span
            lang="en"
            className="absolute right-1 bottom-4 rounded-full border-3 border-white bg-(--finch-bar) px-3.5 py-0.5 text-body font-bold text-white shadow-(--finch-ledge-color) md:right-2 md:bottom-6 md:px-4 md:py-1 md:text-lead"
          >
            {c.type}
          </span>
        </div>
        <h1
          id="result-title"
          className="mt-1 text-[36px] leading-tight font-bold tracking-[-0.8px] text-(--house-ink) md:mt-2 md:text-[56px] md:tracking-[-1.4px]"
        >
          {tr("คุณคือ", "You are")} <span lang="en">{c.name}</span>
        </h1>
        <p className="text-lead font-bold text-ink md:text-title">{text.tagline}</p>
        <p className="max-w-[44ch] text-body text-ink-muted md:text-lead">{text.description}</p>
        {/* The main action fills the row on a phone; the two sit side by side on a wide screen. */}
        <div className="mt-4 grid w-full gap-3 sm:flex sm:w-auto sm:justify-center md:mt-5">
          <Link
            href={`/share/${c.type.toLowerCase()}`}
            className={cn(kitButton({ size: "lg" }), "sm:w-auto")}
          >
            <ShareNetworkIcon size={20} weight="bold" aria-hidden />
            {tr("แชร์เพื่อนของคุณ", "Share your friend")}
          </Link>
          <Link
            href={characterHref(c)}
            className={cn(kitButton({ size: "lg", tone: "white" }), "text-(--finch-bar) sm:w-auto")}
          >
            {tr(`รู้จัก ${c.name} ให้มากขึ้น`, `Get to know ${c.name}`)}
            <ArrowRightIcon size={18} weight="bold" aria-hidden />
          </Link>
        </div>
      </section>

      <SaveResultPrompt
        character={c}
        next={`/results/${c.type.toLowerCase()}`}
        onlyAfterQuiz
        solid
      />

      <nav aria-label={tr("ไปต่อ", "Next")} className="grid gap-3 md:grid-cols-3">
        <MenuCard
          href="/together"
          icon={
            <span className="grid size-13 place-items-center rounded-2xl bg-(--finch-soft)">
              <FluentEmoji name="two_hearts" size={30} outline={false} />
            </span>
          }
          title={tr("เข้ากับใครได้บ้าง", "Who you get along with")}
          hint={tr(`${c.name} กับเพื่อนอีก 15 ตัว`, `${c.name} and the other 15 friends`)}
        />
        <MenuCard
          href={`/houses/${c.house.id}`}
          icon={
            <span className="grid size-13 place-items-center rounded-2xl bg-(--finch-soft)">
              <FluentEmoji name="school" size={30} outline={false} />
            </span>
          }
          title={tr(`บ้าน ${c.house.name}`, `${c.house.name} House`)}
          hint={tr(`พบ ${matesList}`, `Meet ${matesList}`)}
        />
        <MenuCard
          href="/quiz"
          icon={
            <span className="grid size-13 place-items-center rounded-2xl bg-paper-soft">
              <FluentEmoji name="crystal_ball" size={30} outline={false} />
            </span>
          }
          title={tr("ลองทำอีกครั้ง", "Take it again")}
          hint={tr("ตอบใหม่แล้วดูว่าเจอใคร", "Answer again and see who you meet")}
        />
      </nav>

      {/* The shop is not a tab: a quiet way in, where the visitor has just met their friend. */}
      <Link
        href="/shop"
        className="inline-flex min-h-11 items-center gap-1.5 justify-self-center rounded-full px-4 text-body-sm font-bold text-ink-muted hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {tr(`มีของของ ${c.name} ในร้านด้วยนะ`, `${c.name} has things in the shop too`)}
        <ArrowRightIcon size={16} weight="bold" aria-hidden />
      </Link>

      <p className="px-2 text-center text-caption text-balance text-ink">
        {tr(
          "ผลจากแบบทดสอบเพื่อความสนุก คุณเป็นได้มากกว่าบุคลิกเพียงแบบเดียวเสมอ",
          "A result from a quiz for fun. You are always more than one personality.",
        )}
      </p>
    </FinchPage>
  );
}
