"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { characterHref, FriendFace } from "@/components/character-ui";
import { finchCard } from "@/components/finch/finch-ui";
import { HOUSE_THEMES } from "@/components/finch/finch-shared";
import { ChibiStill, kitButton } from "@/components/kit/kit";
import { scrollRow } from "@/components/layout/page-layout";
import {
  relationLabels,
  relations,
  type Relation,
  type RelationKind,
} from "@/lib/character-relations";
import { characters, getCharacter, type Character } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import type { Translate } from "@/lib/i18n/lang";
import { readQuizResult } from "@/lib/quiz-result";
import { cn } from "@/lib/utils";

const KINDS: RelationKind[] = ["pair", "enemy", "blindspot"];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** The written relation between two friends, from either side, if there is one. */
function relationOf(a: Character, b: Character): { kind: RelationKind; rel: Relation } | null {
  for (const [from, to] of [
    [a, b],
    [b, a],
  ]) {
    const entry = relations[from.type];
    const kind = entry && KINDS.find((k) => entry[k].type === to.type);
    if (kind) return { kind, rel: entry[kind] };
  }
  return null;
}

/**
 * One line per letter: what the two share, or how they differ and what helps. Plain rules from the
 * four letters, so every one of the 120 pairs has something to read.
 */
function compare(a: Character, b: Character, tr: Translate) {
  const same: string[] = [];
  const differ: string[] = [];
  const by = (i: number, letter: string) =>
    ([a, b].find((c) => c.type[i] === letter) as Character).name;
  const axes: {
    i: number;
    sameText: Record<string, [string, string]>;
    differText: (x: string, y: string) => [string, string];
    letters: [string, string];
  }[] = [
    {
      i: 0,
      letters: ["E", "I"],
      sameText: {
        E: ["ทั้งคู่ได้พลังจากการอยู่กับผู้คน", "Both get energy from being around people."],
        I: ["ทั้งคู่ชาร์จพลังตอนได้อยู่เงียบ ๆ", "Both recharge in quiet time."],
      },
      differText: (e, i) => [
        `${e} ได้พลังจากผู้คน ส่วน ${i} ชาร์จพลังตอนอยู่คนเดียว เผื่อเวลาเงียบให้กันบ้าง`,
        `${e} gets energy from people, while ${i} recharges alone. Leave each other some quiet time.`,
      ],
    },
    {
      i: 1,
      letters: ["S", "N"],
      sameText: {
        S: ["ทั้งคู่เชื่อสิ่งที่เห็นและจับต้องได้", "Both trust what they can see and touch."],
        N: ["ทั้งคู่ชอบคิดถึงความเป็นไปได้ใหม่ ๆ", "Both love thinking about what could be."],
      },
      differText: (s, n) => [
        `${s} มองสิ่งที่อยู่ตรงหน้า ส่วน ${n} มองไปข้างหน้า เล่าให้กันฟังว่าแต่ละคนเห็นอะไร`,
        `${s} looks at what is here, ${n} looks at what is next. Tell each other what you see.`,
      ],
    },
    {
      i: 2,
      letters: ["T", "F"],
      sameText: {
        T: ["ทั้งคู่ตัดสินใจด้วยเหตุผล", "Both decide with logic."],
        F: ["ทั้งคู่ตัดสินใจด้วยความรู้สึก", "Both decide with feeling."],
      },
      differText: (t, f) => [
        `${t} ถามว่าอะไรถูก ส่วน ${f} ถามว่าใครจะรู้สึกยังไง สองคำถามนี้ใช้คู่กันดีที่สุด`,
        `${t} asks what is right, ${f} asks how everyone will feel. The two questions work best together.`,
      ],
    },
    {
      i: 3,
      letters: ["J", "P"],
      sameText: {
        J: ["ทั้งคู่ชอบมีแผนที่ชัดเจน", "Both like a clear plan."],
        P: ["ทั้งคู่ชอบปล่อยให้วันพาไป", "Both like to let the day lead."],
      },
      differText: (j, p) => [
        `${j} อยากรู้แผนล่วงหน้า ส่วน ${p} อยากเปิดทางเลือกไว้ ตกลงกันก่อนว่าเรื่องไหนต้องแน่นอน`,
        `${j} wants the plan early, ${p} wants to keep options open. Agree first on what has to be fixed.`,
      ],
    },
  ];
  for (const axis of axes) {
    const la = a.type[axis.i];
    if (la === b.type[axis.i]) {
      const [th, en] = axis.sameText[la];
      same.push(tr(th, en));
    } else {
      const [th, en] = axis.differText(by(axis.i, axis.letters[0]), by(axis.i, axis.letters[1]));
      differ.push(tr(th, en));
    }
  }
  return { same, differ };
}

/** A row of all sixteen faces; the chosen one is ringed. */
function FaceStrip({
  label,
  chosen,
  me,
  onPick,
}: {
  label: string;
  chosen: string | null;
  me: string | null;
  onPick: (type: string) => void;
}) {
  const { tr } = useT();
  return (
    <div role="group" aria-label={label} className={scrollRow}>
      {characters.map((c) => {
        const on = c.type === chosen;
        return (
          <button
            key={c.type}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(c.type)}
            className={cn(
              "grid w-[72px] justify-items-center gap-1 rounded-(--finch-r-tile) p-1 text-caption font-bold text-ink",
              on ? "bg-white shadow-(--finch-ledge-sm)" : "opacity-80 hover:opacity-100",
              focus,
            )}
          >
            <span
              style={{ outlineColor: HOUSE_THEMES[c.house.id].bar }}
              className={cn("block w-full rounded-tile", on && "outline-3")}
            >
              <FriendFace type={c.type} />
            </span>
            <span lang="en" className="max-w-full truncate">
              {c.type === me ? tr("ฉัน", "Me") : c.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * How two friends get along: "me" (the visitor's quiz result, or a friend they pick) and anyone
 * else. Opens on the visitor's best match so there is something to read straight away.
 */
export function TogetherView() {
  const { tr } = useT();
  // undefined: this browser not read yet.
  const [me, setMe] = useState<string | null | undefined>(undefined);
  const [picking, setPicking] = useState(false);
  const [other, setOther] = useState<string | null>(null);

  useEffect(() => {
    const type = readQuizResult()?.type ?? null;
    setMe(type);
    if (type) setOther(relations[type]?.pair.type ?? null);
  }, []);

  if (me === undefined) return <div aria-hidden className={cn(finchCard, "h-64 animate-pulse")} />;

  const chooseMe = (type: string) => {
    setMe(type);
    setPicking(false);
    setOther(relations[type]?.pair.type ?? null);
  };

  if (!me || picking) {
    return (
      <div className="grid gap-4">
        <section className={cn(finchCard, "grid gap-3 p-5")}>
          <h2 className="text-title font-bold text-ink">
            {me
              ? tr("เปลี่ยนตัวฉัน", "Change who I am")
              : tr("ก่อนอื่น คุณคือตัวไหน?", "First, which one are you?")}
          </h2>
          <p className="text-body text-ink-soft">
            {tr(
              "ทำควิซเพื่อหาตัวที่เป็นคุณ หรือเลือกตัวที่คิดว่าใช่จากแถวข้างล่าง",
              "Take the quiz to find yours, or pick the one you think fits from the row below.",
            )}
          </p>
          <Link href="/quiz" className={cn(kitButton({ size: "sm" }), "justify-self-start")}>
            {tr("เริ่มทำควิซ", "Take the quiz")}
          </Link>
        </section>
        <FaceStrip label={tr("เลือกตัวฉัน", "Pick me")} chosen={me} me={null} onPick={chooseMe} />
      </div>
    );
  }

  const mine = getCharacter(me) as Character;
  const theirs = other ? getCharacter(other) : undefined;
  const suggested = relations[me];

  return (
    <div className="grid gap-5">
      {suggested ? (
        <div className="grid gap-2">
          <p className="px-1 text-body-sm font-bold text-ink-muted">
            {tr("เริ่มจากคู่เหล่านี้", "Start with these")}
          </p>
          <div className={scrollRow}>
            {KINDS.map((k) => {
              const c = getCharacter(suggested[k].type) as Character;
              const on = c.type === other;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setOther(c.type)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-body-sm font-bold shadow-(--finch-ledge-sm)",
                    on ? "bg-(--finch-bar) text-white" : "bg-white text-ink",
                    focus,
                  )}
                >
                  {tr(relationLabels[k].title, relationLabels[k].titleEn)}
                  <span lang="en" className="opacity-80">
                    {c.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <FaceStrip
        label={tr("เลือกคนที่อยากดู", "Pick who to look at")}
        chosen={other}
        me={me}
        onPick={setOther}
      />

      {theirs ? <Pair mine={mine} theirs={theirs} /> : null}

      <button
        type="button"
        onClick={() => setPicking(true)}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 justify-self-center rounded-full px-4 text-body-sm font-bold text-ink-muted hover:bg-black/5",
          focus,
        )}
      >
        <ArrowsClockwiseIcon size={18} weight="bold" aria-hidden="true" />
        {tr(`ไม่ใช่ ${mine.name}? เปลี่ยนตัวฉัน`, `Not ${mine.name}? Change who I am`)}
      </button>
    </div>
  );
}

/** The two friends side by side, then what links them, what they share and where they differ. */
function Pair({ mine, theirs }: { mine: Character; theirs: Character }) {
  const { tr } = useT();
  const self = mine.type === theirs.type;
  const rel = self ? null : relationOf(mine, theirs);
  const { same, differ } = compare(mine, theirs, tr);
  const a = HOUSE_THEMES[mine.house.id];
  const b = HOUSE_THEMES[theirs.house.id];

  return (
    <div className="grid gap-4" aria-live="polite">
      <section
        aria-label={tr(`${mine.name} กับ ${theirs.name}`, `${mine.name} and ${theirs.name}`)}
        style={{ backgroundImage: `linear-gradient(100deg, ${a.page} 0 50%, ${b.page} 50% 100%)` }}
        className="grid gap-2 overflow-hidden rounded-(--finch-r-card) px-4 pt-4 pb-2 shadow-(--finch-ledge-sm)"
      >
        <p className="justify-self-center rounded-full bg-white px-4 py-1.5 text-body-sm font-bold text-ink">
          {tr("คุณ", "You")} (<span lang="en">{mine.name}</span>) {tr("กับ", "and")}{" "}
          <span lang="en">{theirs.name}</span>
        </p>
        <div className="grid grid-cols-2 items-end">
          <ChibiStill
            type={mine.type}
            size={220}
            className="mx-auto h-auto w-[85%] max-w-[220px]"
          />
          <ChibiStill
            type={theirs.type}
            size={220}
            className="mx-auto h-auto w-[85%] max-w-[220px]"
          />
        </div>
      </section>

      {self ? (
        <section className={cn(finchCard, "grid gap-2 p-5")}>
          <h2 className="text-title font-bold text-ink">
            {tr("เหมือนส่องกระจก", "Like a mirror")}
          </h2>
          <p className="text-body text-ink-soft">
            {tr(
              "ไทป์เดียวกัน เข้าใจกันได้แทบไม่ต้องอธิบาย แต่ก็มักมองข้ามเรื่องเดียวกันด้วย ลองชวนเพื่อนต่างบ้านมาช่วยดูอีกแรง",
              "The same type: you understand each other with hardly a word, but you also tend to miss the same things. Ask a friend from another house for a second look.",
            )}
          </p>
        </section>
      ) : null}

      {rel ? (
        <section className={cn(finchCard, "grid gap-2 p-5")}>
          <h2 className="text-title font-bold text-ink">
            {tr(relationLabels[rel.kind].title, relationLabels[rel.kind].titleEn)}
          </h2>
          <p className="text-body text-ink-soft">{tr(rel.rel.why, rel.rel.whyEn)}</p>
        </section>
      ) : null}

      {!self ? (
        <section className={cn(finchCard, "grid gap-4 p-5 md:grid-cols-2")}>
          {same.length ? (
            <div className="grid content-start gap-2">
              <h2 className="text-lead font-bold text-ink">
                {tr("เหมือนกันตรงนี้", "What you share")}
              </h2>
              <ul className="grid gap-1.5">
                {same.map((line) => (
                  <li key={line} className="text-body text-ink-soft">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {differ.length ? (
            <div className="grid content-start gap-2">
              <h2 className="text-lead font-bold text-ink">
                {tr("ต่างกันตรงนี้", "Where you differ")}
              </h2>
              <ul className="grid gap-1.5">
                {differ.map((line) => (
                  <li key={line} className="text-body text-ink-soft">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <Link
        href={characterHref(theirs)}
        className={cn(kitButton({ tone: "white", size: "sm" }), "justify-self-start")}
      >
        {tr(`ไปหน้าของ ${theirs.name}`, `Visit ${theirs.name}`)}
        <ArrowRightIcon size={18} weight="bold" aria-hidden="true" />
      </Link>
    </div>
  );
}
