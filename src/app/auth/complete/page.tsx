import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";

export const metadata = { title: "Sign in" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const ok = (await searchParams).status === "success";
  return ok ? (
    <EmptyState
      title="เข้าสู่ระบบแล้ว"
      action={
        <Link href="/" className={pillButton()}>
          กลับหน้าแรก
        </Link>
      }
    >
      ยินดีต้อนรับกลับมานะ
    </EmptyState>
  ) : (
    <EmptyState
      title="เข้าสู่ระบบไม่สำเร็จ"
      action={
        <Link href="/auth/google" className={pillButton()}>
          ลองอีกครั้ง
        </Link>
      }
    >
      บางอย่างสะดุดนิดหน่อย ลองใหม่อีกครั้งได้เลย
    </EmptyState>
  );
}
