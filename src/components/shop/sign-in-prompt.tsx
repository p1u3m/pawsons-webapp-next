import Link from "next/link";
import { pillButton } from "@/components/pill-button";

/** Shown instead of order pages when nobody is signed in. */
export function SignInPrompt({
  next,
  title = "เข้าสู่ระบบเพื่อดูออเดอร์",
}: {
  next: string;
  title?: string;
}) {
  return (
    <section className="grid justify-items-center gap-4 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
      <h2 className="text-heading">{title}</h2>
      <p className="max-w-[36ch] text-body text-ink-soft">
        ออเดอร์ผูกกับบัญชีของคุณ เข้าสู่ระบบแล้วจะเห็นทุกรายการที่เคยสั่ง
      </p>
      <Link href={`/auth/google?next=${encodeURIComponent(next)}`} className={pillButton()}>
        เข้าสู่ระบบด้วย Google
      </Link>
    </section>
  );
}
