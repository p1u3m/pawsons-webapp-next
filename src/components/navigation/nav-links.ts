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

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
