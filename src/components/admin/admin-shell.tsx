"use client";

import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowSquareOutIcon,
  CaretUpDownIcon,
  ChartBarIcon,
  NewspaperIcon,
  PackageIcon,
  ReceiptIcon,
  SignOutIcon,
  TicketIcon,
  UsersIcon,
  type Icon,
} from "@phosphor-icons/react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth/use-auth";
import { usePagePath } from "@/lib/i18n/client";

type NavItem = { href: string; label: string; icon: Icon };

const GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "ร้านค้า",
    items: [
      { href: "/admin", label: "ภาพรวม", icon: ChartBarIcon },
      { href: "/admin/orders", label: "ออเดอร์", icon: ReceiptIcon },
      { href: "/admin/products", label: "สินค้า", icon: PackageIcon },
      { href: "/admin/discounts", label: "โค้ดส่วนลด", icon: TicketIcon },
    ],
  },
  {
    label: "เนื้อหา",
    items: [{ href: "/admin/contents", label: "โพสต์", icon: NewspaperIcon }],
  },
  {
    label: "ผู้ใช้",
    items: [{ href: "/admin/members", label: "สมาชิก", icon: UsersIcon }],
  },
];
const ALL = GROUPS.flatMap((group) => group.items);

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

/** "ออเดอร์ / รายละเอียด" for the top bar, from the path. */
function trail(pathname: string): { label: string; href?: string }[] {
  const section = [...ALL].reverse().find((item) => isActive(pathname, item.href));
  if (!section) return [];
  const rest = pathname.slice(section.href.length).replace(/^\//, "");
  if (!rest) return [{ label: section.label }];
  const leaf =
    rest === "new" ? "เพิ่มใหม่" : section.href === "/admin/orders" ? "รายละเอียด" : "แก้ไข";
  return [{ label: section.label, href: section.href }, { label: leaf }];
}

/**
 * Admin frame, laid out like Pawstools: a menu on the left that folds away (a sheet on phones)
 * and a slim top bar with the menu button and where you are.
 */
export function AdminShell({
  email,
  fontClassName,
  children,
}: {
  email: string;
  fontClassName?: string;
  children: ReactNode;
}) {
  const pathname = usePagePath();
  const crumbs = trail(pathname);

  return (
    <SidebarProvider data-admin className={fontClassName}>
      <Sidebar>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" render={<Link href="/admin" />}>
                <Image
                  src="/logos/Logo_main.svg"
                  width={92}
                  height={20}
                  alt="pawsons"
                  preload
                  className="h-5 w-[92px] object-contain"
                />
                <span className="rounded-md border px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Admin
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="เมนูแอดมิน">
            {GROUPS.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
        <SidebarFooter>
          <UserMenu email={email} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" aria-label="เปิดหรือปิดเมนู" />
          <Separator orientation="vertical" className="mr-1 data-vertical:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              {crumbs.map((crumb, i) => (
                <Fragment key={crumb.label}>
                  {i > 0 ? <BreadcrumbSeparator /> : null}
                  <BreadcrumbItem>
                    {crumb.href ? (
                      <BreadcrumbLink render={<Link href={crumb.href} />}>
                        {crumb.label}
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="mx-auto grid w-full max-w-[1200px] min-w-0 content-start gap-6 p-4 pb-10 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const { isMobile, setOpenMobile } = useSidebar();
  const Icon = item.icon;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        render={
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => isMobile && setOpenMobile(false)}
          />
        }
      >
        <Icon aria-hidden="true" weight={active ? "fill" : "regular"} />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function UserMenu({ email }: { email: string }) {
  const auth = useAuth();
  const router = useRouter();
  const name = email.split("@")[0] || "admin";
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />}
          >
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-accent text-xs font-semibold uppercase"
            >
              {name.slice(0, 2)}
            </span>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate font-medium">{name}</span>
              <span className="truncate text-xs text-muted-foreground">{email}</span>
            </span>
            <CaretUpDownIcon aria-hidden="true" className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-(--anchor-width) min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                {email}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/" />}>
              <ArrowSquareOutIcon aria-hidden="true" />
              กลับไปหน้าเว็บ
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => {
                await auth.signOut();
                router.push("/");
              }}
            >
              <SignOutIcon aria-hidden="true" />
              ออกจากระบบ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
