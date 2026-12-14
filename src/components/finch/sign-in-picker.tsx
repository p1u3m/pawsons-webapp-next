"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { kitButton } from "@/components/kit/kit";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** The Google "G", drawn in Google's own colours on the white disc of a sign-in button. */
export function GoogleMark() {
  return (
    <span
      aria-hidden="true"
      className="grid size-7 shrink-0 place-items-center rounded-full bg-white"
    >
      <svg width="16" height="16" viewBox="0 0 48 48">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
    </span>
  );
}

/** Where Google sends the visitor back to: the page they are on (lang prefix included). */
function signInHref(next?: string) {
  const back = next ?? (typeof window === "undefined" ? "/" : window.location.pathname);
  return `/auth/google?next=${encodeURIComponent(back)}`;
}

/**
 * The signed-out /account page: the logo, a welcome, the Google button and one note, straight on
 * the page with nothing around them.
 */
export function SignInPanel({ titleId, next }: { titleId: string; next?: string }) {
  const { tr } = useT();
  return (
    <div className="grid justify-items-center text-center text-ink">
      <Image
        src="/logos/Logo_main.svg"
        alt="Pawsons"
        width={125}
        height={28}
        className="h-7 w-[125px] object-contain"
      />
      <h1 id={titleId} className="mt-6 text-heading leading-[1.4] font-bold">
        {tr("ยินดีต้อนรับ", "Welcome")}
      </h1>
      <p className="mt-1 text-body text-ink-muted">
        {tr(
          "เข้าสู่ระบบเพื่อเก็บผลควิซ บุ๊กมาร์ก และออเดอร์ไว้กับคุณ",
          "Sign in to keep your quiz result, bookmarks and orders with you.",
        )}
      </p>
      <a
        href={signInHref(next)}
        className={cn(kitButton({ size: "lg" }), "mt-8 w-full max-w-xs gap-3")}
      >
        <GoogleMark />
        {tr("เข้าสู่ระบบด้วย Google", "Sign in with Google")}
      </a>
      <p className="mt-4 text-body-sm text-ink-muted">
        {tr(
          "ไม่ต้องตั้งรหัสผ่าน ใช้บัญชี Google ที่มีอยู่ได้เลย",
          "No password needed: use the Google account you already have.",
        )}
      </p>
    </div>
  );
}

/** Escape closes, and the sign-in button takes the focus when the picker opens. */
function usePicker(onClose: () => void) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    box.current?.querySelector("a")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return box;
}

/**
 * Phones, signed out: a panel in the bar's colour that rises out of the bottom bar when the sign-in tab is
 * tapped, like the shop picker: a welcome, one line and the Google button, left aligned.
 * Render it inside the bottom <nav>.
 */
export function SignInSheet({ onClose }: { onClose: () => void }) {
  const box = usePicker(onClose);
  const { tr } = useT();
  return (
    <div
      ref={box}
      role="dialog"
      aria-labelledby="sign-in-sheet-title"
      className="absolute inset-x-0 bottom-full grid gap-5 rounded-t-[28px] bg-(--finch-bar) px-5 pt-6 pb-5 text-left text-white"
    >
      <div className="grid gap-1">
        <h2 id="sign-in-sheet-title" className="text-title font-bold text-white">
          {tr("ยินดีต้อนรับ", "Welcome")}
        </h2>
        <p className="text-body-sm text-white/80">
          {tr(
            "เข้าสู่ระบบเพื่อเก็บผลควิซ บุ๊กมาร์ก และออเดอร์ไว้กับคุณ",
            "Sign in to keep your quiz result, bookmarks and orders with you.",
          )}
        </p>
      </div>
      <a href={signInHref()} className={cn(kitButton({ tone: "white", size: "lg" }), "gap-3")}>
        <GoogleMark />
        {tr("เข้าสู่ระบบด้วย Google", "Sign in with Google")}
      </a>
    </div>
  );
}
