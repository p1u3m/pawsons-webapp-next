"use client";

import { pillButton } from "@/components/pill-button";
import { EmptyState } from "@/components/states";
import { useT } from "@/lib/i18n/client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const { tr } = useT();
  return (
    <EmptyState
      title={tr("ขอพักสักครู่นะ", "Taking a short break")}
      action={
        <button type="button" className={pillButton()} onClick={retry}>
          {tr("ลองอีกครั้ง", "Try again")}
        </button>
      }
    >
      {tr("หน้านี้โหลดไม่สำเร็จ ลองอีกครั้งได้เลย", "This page did not load. Please try again.")}
    </EmptyState>
  );
}
