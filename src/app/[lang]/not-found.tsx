import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const { tr } = await getT();
  return (
    <EmptyState
      title={tr("ดูเหมือนเราจะหลงทางนิดหน่อย", "Looks like we got a little lost")}
      action={
        <Link href="/" className={pillButton()}>
          {tr("กลับหน้าแรก", "Back to home")}
        </Link>
      }
    >
      {tr(
        "หน้านี้ยังไม่มี แต่เพื่อน ๆ รอคุณอยู่ที่บ้านนะ",
        "This page does not exist, but your friends are waiting for you at home.",
      )}
    </EmptyState>
  );
}
