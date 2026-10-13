"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const MAX_TRIES = 20;

/** While the payment is still being confirmed, ask the server again every few seconds (about a minute). */
export function OrderResultPoller({ active }: { active: boolean }) {
  const router = useRouter();
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!active || tries >= MAX_TRIES) return;
    const timer = setTimeout(() => {
      router.refresh();
      setTries((n) => n + 1);
    }, 3000);
    return () => clearTimeout(timer);
  }, [active, tries, router]);

  if (!active) return null;
  return (
    <p role="status" className="max-w-[44ch] text-body-sm text-ink-muted">
      {tries >= MAX_TRIES
        ? "ธนาคารยังไม่ยืนยันกลับมา ไม่ต้องจ่ายซ้ำนะ ดูสถานะล่าสุดได้ที่ออเดอร์ของฉัน"
        : "กำลังรอการยืนยันการชำระเงิน…"}
    </p>
  );
}
