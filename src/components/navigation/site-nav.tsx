"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/use-auth";
import { cn } from "@/lib/utils";
import { AuthMenu, AuthNavItem } from "./auth-control";
import { isAdminPath } from "./hide-on-admin";
import {
  bottomNavDisc,
  bottomNavItem,
  navFocus as focus,
  isNavActive,
  NAV_LINKS,
} from "./nav-links";

type Auth = ReturnType<typeof useAuth>;

/** Desktop (768px and up): floating cream bar with the logo, four links and the account. */
function Navbar({ auth }: { auth: Auth }) {
  const pathname = usePathname();
  return (
    <div className="pointer-events-none sticky top-4 z-50 w-full px-4 max-md:hidden">
      <header className="pointer-events-auto mx-auto flex h-16 max-w-[1040px] items-center justify-between gap-3 rounded-full bg-cream py-2 pr-3 pl-6 shadow-card">
        <Link
          href="/"
          aria-label="Pawsons หน้าแรก"
          className={cn("flex min-h-11 shrink-0 items-center rounded-tile hover:opacity-75", focus)}
        >
          <Image
            src="/logos/Logo_main.svg"
            width={130}
            height={30}
            alt="pawsons"
            preload
            className="h-7 w-[125px] object-contain max-lg:w-24"
          />
        </Link>
        <nav aria-label="Main Navigation" className="ml-auto">
          <ul className="flex gap-1 max-lg:gap-0.5">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = isNavActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-full px-3.5 py-2 text-body-sm font-medium whitespace-nowrap max-lg:gap-1.5 max-lg:px-2.5",
                      focus,
                      active
                        ? "bg-sun font-semibold text-sun-ink"
                        : "text-ink-muted hover:bg-paper-soft hover:text-ink",
                    )}
                  >
                    <Icon
                      className="size-[18px] max-lg:hidden"
                      aria-hidden="true"
                      weight={active ? "fill" : "bold"}
                    />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <AuthMenu auth={auth} />
      </header>
    </div>
  );
}

/** Phones: the logo on its own row at the top (scrolls away). */
function MobileTopBar() {
  return (
    <div className="flex h-14 items-center justify-center md:hidden">
      <Link
        href="/"
        aria-label="Pawsons หน้าแรก"
        className={cn("flex min-h-11 items-center rounded-tile", focus)}
      >
        <Image
          src="/logos/Logo_main.svg"
          width={130}
          height={30}
          alt="pawsons"
          className="h-7 w-[125px] object-contain"
        />
      </Link>
    </div>
  );
}

/** Phones: floating bar at the bottom with the four links and the account. */
function BottomNav({ auth }: { auth: Auth }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 rounded-full bg-cream shadow-card md:hidden"
    >
      <ul className="flex items-stretch justify-around px-2 py-1">
        {NAV_LINKS.map(({ href, label, icon: Icon }) => {
          const active = isNavActive(pathname, href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(bottomNavItem, focus)}
              >
                <span
                  className={cn(bottomNavDisc, active ? "bg-sun text-sun-ink" : "text-ink-muted")}
                >
                  <Icon size={22} aria-hidden="true" weight={active ? "fill" : "bold"} />
                </span>
                <span
                  className={cn(
                    "text-caption leading-[1.2] font-semibold",
                    active ? "text-ink" : "text-ink-muted",
                  )}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <AuthNavItem auth={auth} />
        </li>
      </ul>
    </nav>
  );
}

export function SiteNav() {
  // One session read for both bars; public pages stay static because it runs in the browser.
  const auth = useAuth();
  if (isAdminPath(usePathname())) return null;
  return (
    <>
      <Navbar auth={auth} />
      <MobileTopBar />
      <BottomNav auth={auth} />
    </>
  );
}
