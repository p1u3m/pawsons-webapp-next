import { T } from "@/lib/i18n/client";
import { statusLabel } from "@/lib/shop/orders";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  pending: "bg-amber/25 text-amber-ink",
  paid: "bg-green/25 text-green-ink",
  canceled: "bg-paper-soft text-ink-muted",
  refunded: "bg-paper-soft text-ink-muted",
};

/** The state of an order as a small pill. */
export function OrderStatusPill({
  status,
  fulfillment,
  className,
}: {
  status: string;
  fulfillment?: string | null;
  className?: string;
}) {
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-body-sm font-semibold",
        tone[status] ?? tone.canceled,
        className,
      )}
    >
      <T th={statusLabel(status, fulfillment)} en={statusLabel(status, fulfillment, "en")} />
    </span>
  );
}
