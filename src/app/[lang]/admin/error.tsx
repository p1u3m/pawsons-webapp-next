"use client";

import { adminButton, adminCard } from "@/components/admin/admin-ui";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <section className={`${adminCard} grid justify-items-start gap-3`}>
      <h1 className="text-2xl font-semibold tracking-tight">โหลดหน้านี้ไม่สำเร็จ</h1>
      <p className="text-sm text-muted-foreground">ข้อมูลยังอยู่ครบ ลองโหลดใหม่อีกครั้งได้เลย</p>
      <button type="button" className={adminButton()} onClick={retry}>
        ลองอีกครั้ง
      </button>
    </section>
  );
}
