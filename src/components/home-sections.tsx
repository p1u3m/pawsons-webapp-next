import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { TextTile } from "@/components/tiles";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/**
 * The closing nudge back to the quiz. With `house` it takes the house pattern and ink of the
 * surrounding page (needs houseVars on an ancestor), otherwise the dandelion tint.
 */
export async function QuizInvite({ house = false }: { house?: boolean }) {
  const { tr } = await getT();
  return (
    <TextTile
      aria-labelledby="invite-title"
      className={cn(
        "shadow-none md:p-14",
        house ? "pattern-tile bg-transparent text-(--house-ink)" : "bg-dandelion",
      )}
    >
      <h2
        id="invite-title"
        className="text-[clamp(32px,6vw,48px)] leading-[1.1] tracking-[-0.02em] text-balance"
      >
        {tr("พร้อมเจอเพื่อนของคุณหรือยัง?", "Ready to meet your friend?")}
      </h2>
      <p
        className={cn(
          "max-w-[36ch] text-body text-pretty",
          house ? "text-(--house-ink)" : "text-ink-soft",
        )}
      >
        {tr(
          "ใช้เวลาไม่กี่นาที แล้วค่อย ๆ ทำความรู้จักตัวเองไปพร้อมกัน",
          "It only takes a few minutes, and you get to know yourself along the way.",
        )}
      </p>
      <Link href="/quiz" className={pillButton()}>
        {tr("เริ่มทำควิซ", "Take the quiz")}
      </Link>
    </TextTile>
  );
}
