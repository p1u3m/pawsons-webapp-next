import Image from "next/image";
import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export async function SiteFooter() {
  const { tr } = await getT();
  return (
    // On phones the bottom padding leaves room for the bottom navigation.
    <footer className="wrap flex flex-wrap items-center justify-between gap-8 pt-10 pb-11 max-md:flex-col max-md:gap-5 max-md:pt-9 max-md:pb-[calc(96px+env(safe-area-inset-bottom,16px))] max-md:text-center">
      <Link
        href="/"
        className="group flex min-h-11 shrink-0 items-center"
        aria-label={tr("Pawsons หน้าแรก", "Pawsons home")}
      >
        <Image
          src="/logos/Logo_main.svg"
          alt="pawsons"
          width={125}
          height={28}
          className="h-7 w-[125px] object-contain group-hover:opacity-80"
        />
      </Link>
      <div className="flex flex-col gap-0.5">
        <p className="text-body-sm font-medium text-ink">A little place to be you.</p>
        <span className="text-body-sm text-ink-muted">
          {tr("ค่อย ๆ รู้จักกัน ในจังหวะของคุณ", "Getting to know each other, at your own pace.")}
        </span>
      </div>
      <small className="ml-auto text-caption text-ink-muted max-md:ml-0">
        © {new Date().getFullYear()} Pawsons
      </small>
    </footer>
  );
}
