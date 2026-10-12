"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DownloadSimpleIcon, ShareNetworkIcon } from "@phosphor-icons/react";
import { characterHref } from "@/components/character-ui";
import { drawStoryCard } from "@/components/share/draw-story-card";
import { IconDisc, pillButton, textLink } from "@/components/pill-button";
import { Bone } from "@/components/states";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export default function ShareCard({
  character: c,
  keywords,
}: {
  character: Character;
  keywords: readonly string[];
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // The card is drawn as soon as the page opens: it is the preview, and a tap
  // on "share" can call navigator.share straight away. Phones refuse a share
  // that comes after slow work, once the tap no longer counts as the person's
  // own action.
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    let url = "";
    setCard(null);
    setFailed(false);
    drawStoryCard(c, keywords)
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [c, keywords]);

  async function save(share: boolean) {
    setBusy(true);
    setMessage("");
    const name = `pawsons-${c.name.toLowerCase()}-story.png`;
    try {
      const blob = card?.blob ?? (await drawStoryCard(c, keywords));
      const file = new File([blob], name, { type: "image/png" });
      if (share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `My Pawson is ${c.name}`,
          });
          setMessage("แชร์การ์ดแล้ว");
          return;
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") {
            setMessage("ยกเลิกการแชร์แล้ว");
            return;
          }
          // Sharing was refused (for example no user activation): save it instead.
        }
      }
      download(blob, name);
      setMessage("บันทึกการ์ดแล้ว นำภาพไปเลือกใน Instagram Story ได้เลย");
    } catch {
      setMessage("สร้างการ์ดไม่สำเร็จ ลองอีกครั้งนะ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto mt-6 grid max-w-[920px] items-center gap-8 md:grid-cols-2 md:gap-16">
      <div className="aspect-[9/16] w-[min(340px,100%)] justify-self-center">
        {card ? (
          // A plain img: the preview is the exact PNG that gets saved.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.url}
            alt={`การ์ดของ ${c.name} (${c.type}) จาก Pawsons`}
            width={1080}
            height={1920}
            className="size-full rounded-card-sm shadow-card"
          />
        ) : failed ? (
          <p className="grid size-full place-items-center rounded-card-sm bg-paper-soft p-6 text-center text-body-sm text-ink-muted">
            แสดงตัวอย่างการ์ดไม่ได้ในตอนนี้ กดปุ่มด้านล่างเพื่อลองสร้างอีกครั้ง
          </p>
        ) : (
          <Bone className="size-full rounded-card-sm" />
        )}
      </div>

      <div className="grid justify-items-start gap-3">
        <h1 className="text-[clamp(32px,4vw,44px)]">
          ส่งต่อมุมเล็ก ๆ
          <br />
          ที่เป็นคุณ
        </h1>
        <p className="text-body">
          เก็บการ์ดของ {c.name} ไว้ หรือส่งให้เพื่อนรู้จักคุณอีกนิด
        </p>
        <div className="mt-3 grid w-full gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => save(false)}
            className={cn(
              pillButton(),
              "max-md:w-full max-md:whitespace-normal",
            )}
          >
            {busy ? "กำลังสร้างการ์ด…" : "ดาวน์โหลด Story Card"}
            <IconDisc>
              <DownloadSimpleIcon size={18} weight="bold" aria-hidden="true" />
            </IconDisc>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => save(true)}
            data-ready={card ? "true" : "false"}
            className={cn(
              pillButton({ variant: "secondary" }),
              "max-md:w-full max-md:whitespace-normal",
            )}
          >
            แชร์การ์ด
            <IconDisc>
              <ShareNetworkIcon size={18} weight="bold" aria-hidden="true" />
            </IconDisc>
          </button>
        </div>
        <p role="status" className="min-h-6 text-body-sm">
          {message}
        </p>
        <Link href={characterHref(c)} className={textLink}>
          กลับไปหา {c.name}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  );
}
