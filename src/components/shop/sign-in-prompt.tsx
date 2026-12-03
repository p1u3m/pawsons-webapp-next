import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { getT } from "@/lib/i18n/server";

/** Shown instead of order pages when nobody is signed in. */
export async function SignInPrompt({ next, title }: { next: string; title?: string }) {
  const { tr } = await getT();
  return (
    <section className="grid justify-items-center gap-4 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
      <h2 className="text-heading">
        {title ?? tr("เข้าสู่ระบบเพื่อดูออเดอร์", "Sign in to see your orders")}
      </h2>
      <p className="max-w-[36ch] text-body text-ink-soft">
        {tr(
          "ออเดอร์ผูกกับบัญชีของคุณ เข้าสู่ระบบแล้วจะเห็นทุกรายการที่เคยสั่ง",
          "Orders belong to your account. Sign in to see everything you have ordered.",
        )}
      </p>
      <Link href={`/auth/google?next=${encodeURIComponent(next)}`} className={pillButton()}>
        {tr("เข้าสู่ระบบด้วย Google", "Sign in with Google")}
      </Link>
    </section>
  );
}
