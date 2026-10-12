"use client";

import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <EmptyState
      title="ขอพักสักครู่นะ"
      action={
        <button type="button" className={pillButton()} onClick={reset}>
          ลองอีกครั้ง
        </button>
      }
    >
      หน้านี้โหลดไม่สำเร็จ ลองอีกครั้งได้เลย
    </EmptyState>
  );
}
