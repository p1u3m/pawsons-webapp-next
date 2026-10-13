"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AuthControl } from "./auth-control";
import { isNavActive, NAV_LINKS } from "./nav-links";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green";

/** Desktop (768px and up): floating cream bar with the logo and four links. */
function Navbar() {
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
        <AuthControl />
      </header>
    </div>
  );
}

/** Phones: the logo on its own row at the top (scrolls away). */
function MobileTopBar() {
  return (
    // The logo is centred; on the narrowest phones it moves left so the sign-in pill fits beside it.
    <div className="relative flex h-14 items-center justify-center tiny:justify-between tiny:px-4 md:hidden">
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
      <div className="absolute right-4 tiny:static">
        <AuthControl />
      </div>
    </div>
  );
}

/** Phones: floating bar at the bottom with the four links. */
function BottomNav() {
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
                className={cn(
                  "group flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-full",
                  focus,
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full",
                    active ? "bg-sun text-sun-ink" : "text-ink-muted",
                  )}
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
      </ul>
    </nav>
  );
}

export function SiteNav() {
  return (
    <>
      <Navbar />
      <MobileTopBar />
      <BottomNav />
    </>
  );
}
