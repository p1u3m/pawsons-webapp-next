import type { ComponentProps } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";
import { adminInput } from "./base";

/**
 * A dropdown in the admin style: same height, border and focus as the text fields, the
 * browser's own arrow hidden and a caret drawn inside the right padding.
 */
export function AdminSelect({
  className,
  wrapperClassName,
  children,
  ...props
}: ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <span className={cn("relative block", wrapperClassName)}>
      <select {...props} className={cn(adminInput, "appearance-none pr-10", className)}>
        {children}
      </select>
      <CaretDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  );
}
