import Link from "next/link";
import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";

export default function NotFound() {
  return (
    <EmptyState
      title="ดูเหมือนเราจะหลงทางนิดหน่อย"
      action={
        <Link href="/" className={pillButton()}>
          กลับหน้าแรก
        </Link>
      }
    >
      หน้านี้ยังไม่มี แต่เพื่อน ๆ รอคุณอยู่ที่บ้านนะ
    </EmptyState>
  );
}
