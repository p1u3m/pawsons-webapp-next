"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pillButton } from "@/components/pill-button";
import { avatarUrl, displayName } from "@/lib/auth/display";
import { useAuth } from "@/lib/auth/use-auth";
import { cn } from "@/lib/utils";

/** "เข้าสู่ระบบ" when signed out; the person's picture and "ออกจากระบบ" when signed in. */
export function AuthControl() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();

  // Keep the space while the session is read, so the bar does not jump.
  if (loading) return <span aria-hidden="true" className="block h-12 w-28" />;

  if (!user) {
    const here = pathname.startsWith("/auth") ? "/" : pathname;
    return (
      <Link
        href={`/auth/google?next=${encodeURIComponent(here)}`}
        // Narrower on phones, where it shares the top row with the centred logo.
        className={cn(pillButton({ variant: "secondary", size: "sm" }), "max-md:px-3.5")}
      >
        เข้าสู่ระบบ
      </Link>
    );
  }

  const name = displayName(user);
  const picture = avatarUrl(user);
  return (
    <div className="flex items-center gap-2">
      <span
        title={name}
        className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-paper-soft text-body-sm font-semibold text-ink"
      >
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={picture}
            alt=""
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
        )}
      </span>
      <button
        type="button"
        onClick={signOut}
        className="min-h-11 rounded-full px-3 text-body-sm font-medium text-ink-muted hover:bg-paper-soft hover:text-ink"
      >
        ออกจากระบบ
      </button>
    </div>
  );
}
