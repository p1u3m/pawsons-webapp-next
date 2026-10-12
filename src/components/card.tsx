import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const surface = "rounded-card-sm bg-cream p-3 md:p-4";

/** Cream card on a still ledge (information only). */
export function Card({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cn(surface, "shadow-ledge-sm", className)}
      {...props}
    />
  );
}

/** Cream card that is a link: the ledge rises on hover and sinks when pressed. */
export function CardLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(surface, "block press-card [--depth:3px]", className)}
      {...props}
    />
  );
}
