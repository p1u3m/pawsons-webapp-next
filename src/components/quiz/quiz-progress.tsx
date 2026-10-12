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
  return (
    <>
      <div className="flex items-center justify-between gap-3 text-body-sm text-ink-muted">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-full bg-ink/5 px-4 text-body-sm font-medium text-ink hover:bg-ink/10"
        >
          ← ย้อนกลับ
        </button>
        {/* Not a live region: the focused heading already announces each step. */}
        <span>
          คำถามที่ {step + 1} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="ความคืบหน้าคำถาม"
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
              i <= step ? "bg-green" : "bg-ink/10",
            )}
          />
        ))}
      </div>
    </>
  );
}
