"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BannerCard, ChibiStill, kitButton, themeVars } from "@/components/kit/kit";
import { useAuth } from "@/lib/auth/use-auth";
import type { Character } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import { readQuizResult } from "@/lib/quiz-result";
import { cn } from "@/lib/utils";

/**
 * Invites a visitor who is not signed in to take their character as a roommate (keep it with an
 * account). Once they sign in,
 * CollectProvider saves the result from this browser to the account. Shows nothing to members,
 * and on the result page nothing to someone who opened a shared link without taking the quiz.
 */
export function SaveResultPrompt({
  character: c,
  next,
  onlyAfterQuiz = false,
  solid = false,
  className,
}: {
  /** The solid house colour with a white button, for a page that already shows the house pattern. */
  solid?: boolean;
  character: Character;
  /** Where sign-in returns to. */
  next: string;
  /** Show only when this browser's last quiz result is this character. */
  onlyAfterQuiz?: boolean;
  className?: string;
}) {
  const { user, loading } = useAuth();
  const [played, setPlayed] = useState(!onlyAfterQuiz);
  const { tr } = useT();

  useEffect(() => {
    if (onlyAfterQuiz) setPlayed(readQuizResult()?.type === c.type);
  }, [onlyAfterQuiz, c.type]);

  if (loading || user || !played) return null;
  return (
    <div style={themeVars(c.house.id)} className={cn("w-full text-left", className)}>
      <BannerCard
        pattern={solid ? undefined : c.house}
        titleId="save-result-title"
        eyebrow={tr("รูมเมท", "Roommate")}
        title={tr(`ชวน ${c.name} มาเป็นรูมเมทของคุณ`, `Invite ${c.name} to be your roommate`)}
        text={tr(
          `เข้าสู่ระบบแล้ว ${c.name} จะย้ายมาอยู่ห้องเดียวกับคุณ เปิดจากเครื่องไหนก็เจอกัน แล้วเริ่มเก็บของสะสมไปด้วยกัน`,
          `Sign in and ${c.name} moves into your room. Find each other on any device and start collecting together.`,
        )}
        art={<ChibiStill type={c.type} size={176} className="h-auto w-full" />}
        action={
          <Link
            href={`/auth/google?next=${encodeURIComponent(next)}`}
            className={kitButton({ size: "sm", tone: solid ? "white" : "primary" })}
          >
            {tr("เข้าสู่ระบบด้วย Google", "Sign in with Google")}
          </Link>
        }
      />
    </div>
  );
}
