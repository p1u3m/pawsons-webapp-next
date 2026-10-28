"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GearSixIcon, ReceiptIcon, SignInIcon, SignOutIcon } from "@phosphor-icons/react";
import type { User } from "@supabase/supabase-js";
import { pillButton } from "@/components/pill-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { avatarUrl, displayName } from "@/lib/auth/display";
import type { useAuth } from "@/lib/auth/use-auth";
import { cn } from "@/lib/utils";
import { bottomNavDisc, bottomNavItem, navFocus as focus } from "./nav-links";

type Auth = ReturnType<typeof useAuth>;

/** Where to come back to after signing in (never back into the sign-in pages). */
function useSignInHref() {
  const pathname = usePathname();
  const here = pathname.startsWith("/auth") ? "/" : pathname;
  return `/auth/google?next=${encodeURIComponent(here)}`;
}

/** The Google picture, or the first letter of the name on a soft disc. */
function Avatar({ user, className }: { user: User; className?: string }) {
  const name = displayName(user);
  const picture = avatarUrl(user);
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-paper-soft text-body-sm font-semibold text-ink",
        className,
      )}
    >
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
      ) : (
        <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
      )}
    </span>
  );
}

/** The menu behind the profile button: who is signed in, and the way out. */
function ProfileMenu({ auth, user, side }: { auth: Auth; user: User; side: "top" | "bottom" }) {
  const name = displayName(user);
  return (
    <DropdownMenuContent
      side={side}
      align="end"
      sideOffset={side === "top" ? 12 : 8}
      className="w-64 max-w-[calc(100vw-24px)] rounded-card-sm bg-cream p-2 text-ink shadow-card ring-1 ring-ink/5"
    >
      <DropdownMenuGroup>
        <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2">
          <Avatar user={user} className="size-10" />
          <span className="grid min-w-0">
            <span className="truncate text-body-sm font-semibold text-ink">{name}</span>
            {user.email ? (
              <span className="truncate text-caption font-normal text-ink-muted">{user.email}</span>
            ) : null}
          </span>
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator className="mx-1 my-1 h-px bg-line" />
      <DropdownMenuItem
        render={<Link href="/shop/orders" />}
        className="min-h-11 gap-2.5 rounded-tile px-3 text-body-sm font-medium text-ink focus:bg-paper-soft focus:text-ink"
      >
        <ReceiptIcon className="size-[18px]" weight="bold" aria-hidden="true" />
        ออเดอร์ของฉัน
      </DropdownMenuItem>
      {auth.isAdmin ? (
        <DropdownMenuItem
          render={<Link href="/admin" />}
          className="min-h-11 gap-2.5 rounded-tile px-3 text-body-sm font-medium text-ink focus:bg-paper-soft focus:text-ink"
        >
          <GearSixIcon className="size-[18px]" weight="bold" aria-hidden="true" />
          จัดการเว็บ
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuItem
        onClick={auth.signOut}
        className="min-h-11 gap-2.5 rounded-tile px-3 text-body-sm font-medium text-ink focus:bg-paper-soft focus:text-ink"
      >
        <SignOutIcon className="size-[18px]" weight="bold" aria-hidden="true" />
        ออกจากระบบ
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}

/** Desktop bar: a "เข้าสู่ระบบ" pill, or the profile button that opens the menu. */
export function AuthMenu({ auth }: { auth: Auth }) {
  const signInHref = useSignInHref();

  // Keep the space while the session is read, so the bar does not jump.
  if (auth.loading) return <span aria-hidden="true" className="block h-12 w-28" />;

  if (!auth.user) {
    return (
      <Link href={signInHref} className={pillButton({ variant: "secondary", size: "sm" })}>
        เข้าสู่ระบบ
      </Link>
    );
  }

  const name = displayName(auth.user);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`บัญชีของ ${name}`}
        className={cn(
          "grid size-12 shrink-0 place-items-center rounded-full hover:bg-paper-soft data-popup-open:bg-paper-soft",
          focus,
        )}
      >
        <Avatar user={auth.user} className="size-9" />
      </DropdownMenuTrigger>
      <ProfileMenu auth={auth} user={auth.user} side="bottom" />
    </DropdownMenu>
  );
}

/** Phones: the fifth bottom-nav item, shaped like the four links beside it. */
export function AuthNavItem({ auth }: { auth: Auth }) {
  const signInHref = useSignInHref();
  const label = "text-caption leading-[1.2] font-semibold text-ink-muted";

  if (auth.loading) {
    return (
      <span aria-hidden="true" className={bottomNavItem}>
        <span className={bottomNavDisc} />
        <span className={label}>&nbsp;</span>
      </span>
    );
  }

  if (!auth.user) {
    return (
      <Link href={signInHref} className={cn(bottomNavItem, focus)}>
        <span className={cn(bottomNavDisc, "text-ink-muted")}>
          <SignInIcon size={22} aria-hidden="true" weight="bold" />
        </span>
        <span className={label}>เข้าสู่ระบบ</span>
      </Link>
    );
  }

  const name = displayName(auth.user);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`บัญชีของ ${name}`}
        className={cn(bottomNavItem, "group/profile", focus)}
      >
        <span className={cn(bottomNavDisc, "group-data-popup-open/profile:bg-paper-soft")}>
          <Avatar user={auth.user} className="size-7" />
        </span>
        <span aria-hidden="true" className={label}>
          บัญชี
        </span>
      </DropdownMenuTrigger>
      <ProfileMenu auth={auth} user={auth.user} side="top" />
    </DropdownMenu>
  );
}
