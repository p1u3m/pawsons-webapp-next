"use client";

import { useT } from "@/lib/i18n/client";
import { LANG_COOKIE, LANG_COOKIE_OPTIONS, type Lang } from "@/lib/i18n/lang";
import { cn } from "@/lib/utils";

const OPTIONS: { lang: Lang; label: string; name: string }[] = [
  { lang: "th", label: "TH", name: "ภาษาไทย" },
  { lang: "en", label: "ENG", name: "English" },
];

/** Saves the choice for the proxy, then loads the page again in that language. */
function choose(lang: Lang) {
  const { path, maxAge, sameSite } = LANG_COOKIE_OPTIONS;
  document.cookie = `${LANG_COOKIE}=${lang}; path=${path}; max-age=${maxAge}; samesite=${sameSite}`;
  // A full load: pages the router already holds were built in the other language.
  window.location.reload();
}

/** TH | ENG, floating in the top right corner of every public page (106px wide). */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, tr } = useT();
  return (
    <div
      role="group"
      aria-label={tr("ภาษา", "Language")}
      className={cn(
        "flex h-12 items-center gap-0.5 rounded-full bg-(--finch-card) p-1 text-body-sm font-bold text-ink shadow-(--finch-ledge-sm)",
        className,
      )}
    >
      {OPTIONS.map((o) => {
        const on = o.lang === lang;
        return (
          <button
            key={o.lang}
            type="button"
            lang={o.lang}
            aria-pressed={on}
            aria-label={o.name}
            onClick={() => {
              if (!on) choose(o.lang);
            }}
            className={cn(
              "grid h-full w-12 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
              on ? "bg-(--finch-bar) text-white" : "text-ink-muted hover:bg-black/5",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
