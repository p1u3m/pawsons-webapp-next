import { ImageIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";

/** What stands in a picture frame while a product or post has no picture: a quiet icon, nothing else. */
export function PicturePlaceholder({ className }: { className?: string }) {
  return (
    <span data-placeholder className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <ImageIcon weight="duotone" className={cn("size-1/4 text-ink-faint", className)} />
    </span>
  );
}
