"use client";

import { useSearchParams } from "next/navigation";
import { isVibe } from "@/lib/quiz-steps";

/**
 * The word chosen in the quiz, read from ?vibe= in the browser so the result
 * page itself stays static. Only the ten words the quiz offers are shown.
 */
export function VibeNote() {
  const vibe = useSearchParams().get("vibe") ?? undefined;
  if (!isVibe(vibe)) return null;
  return (
    <p className="rounded-full bg-clover px-4 py-1.5 text-body-sm font-medium text-green-ink">
      สิ่งที่ขาดไม่ได้ในที่พักใจ: <strong>{vibe}</strong>
    </p>
  );
}
