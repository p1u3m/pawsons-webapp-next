import { CaretLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** The back button, "question N of M" and one bar segment per question. */
export function QuizProgress({
  step,
  total,
  onBack,
}: {
  step: number;
  total: number;
  onBack: () => void;
}) {
  const { tr } = useT();
  return (
    <>
      <div className="flex items-center justify-between gap-3 text-body-sm text-ink-muted">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink/5 pr-4 pl-3 text-body-sm font-bold text-ink hover:bg-ink/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <CaretLeftIcon size={16} weight="bold" aria-hidden />
          {tr("ย้อนกลับ", "Back")}
        </button>
        {/* Not a live region: the focused heading already announces each step. */}
        <span>{tr(`คำถามที่ ${step + 1} / ${total}`, `Question ${step + 1} of ${total}`)}</span>
      </div>
      <div
        role="progressbar"
        aria-label={tr("ความคืบหน้าคำถาม", "Quiz progress")}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step + 1}
        className="mt-5 mb-4 flex gap-1.5"
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              i <= step ? "bg-(--finch-bar)" : "bg-ink/10",
            )}
          />
        ))}
      </div>
    </>
  );
}
