import {
  BookOpenTextIcon,
  HouseLineIcon,
  PawPrintIcon,
  StorefrontIcon,
  type Icon,
} from "@phosphor-icons/react";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
}

export const NAV_LINKS: NavItem[] = [
  { href: "/characters", label: "Characters", icon: PawPrintIcon },
  { href: "/houses", label: "Houses", icon: HouseLineIcon },
  // Contents and Shop stay in the menu on purpose: their pages arrive in phases 3 and 4,
  // until then they open the not-found page.
  { href: "/contents", label: "Contents", icon: BookOpenTextIcon },
  { href: "/shop", label: "Shop", icon: StorefrontIcon },
];

/** The focus ring shared by every menu control. */
export const navFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green";

/** One bottom-nav item on phones: an icon disc over a short label. */
export const bottomNavItem =
  "group flex min-h-[60px] w-full flex-col items-center justify-center gap-0.5 rounded-full";

/** The icon disc of a bottom-nav item; a little narrower on the smallest phones. */
export const bottomNavDisc = "flex h-8 w-14 items-center justify-center rounded-full tiny:w-12";

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
