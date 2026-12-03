import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";
import { getT } from "@/lib/i18n/server";

export const metadata = { title: "Sign in" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const ok = (await searchParams).status === "success";
  const { tr } = await getT();
  return ok ? (
    <EmptyState
      title={tr("เข้าสู่ระบบแล้ว", "You are signed in")}
      action={
        <Link href="/" className={pillButton()}>
          {tr("กลับหน้าแรก", "Back home")}
        </Link>
      }
    >
      {tr("ยินดีต้อนรับกลับมานะ", "Welcome back!")}
    </EmptyState>
  ) : (
    <EmptyState
      title={tr("เข้าสู่ระบบไม่สำเร็จ", "Sign-in did not work")}
      action={
        <Link href="/auth/google" className={pillButton()}>
          {tr("ลองอีกครั้ง", "Try again")}
        </Link>
      }
    >
      {tr(
        "บางอย่างสะดุดนิดหน่อย ลองใหม่อีกครั้งได้เลย",
        "Something went a little wrong. Please try again.",
      )}
    </EmptyState>
  );
}
