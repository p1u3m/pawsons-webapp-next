import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const surface = "rounded-card-sm bg-cream p-3 md:p-4";

/** Cream card on a still ledge (information only). */
export function Card({ className, ...props }: ComponentProps<"article">) {
  return <article className={cn(surface, "shadow-ledge-sm", className)} {...props} />;
}
