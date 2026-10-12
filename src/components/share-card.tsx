"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { characterHref } from "@/components/character-ui";
import { IconDisc, pillButton, textLink } from "@/components/pill-button";
import type { Character } from "@/lib/data";
import { cn } from "@/lib/utils";

const FONT = '"FC Iconic Rounded"';
const INK = "#181818";

async function loadImage(src: string) {
  const img = new window.Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Draw the 1080x1920 story card and return it as a PNG blob. */
async function makeCard(c: Character) {
  await Promise.all([
    document.fonts.load(`400 32px ${FONT}`),
    document.fonts.load(`600 90px ${FONT}`),
  ]);
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.fillStyle = c.house.color;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = `32px ${FONT}`;
  ctx.fillText("A LITTLE PIECE OF ME", 540, 270);
  const title = `I feel like ${c.name}.`;
  ctx.font = `600 90px ${FONT}`;
  const width = ctx.measureText(title).width;
  if (width > 940) ctx.font = `600 ${Math.floor((90 * 940) / width)}px ${FONT}`;
  ctx.fillText(title, 540, 415);

  const art = await loadImage(c.image);
  const scale = Math.min(740 / art.width, 760 / art.height);
  ctx.drawImage(
    art,
    (1080 - art.width * scale) / 2,
    580 + (760 - art.height * scale) / 2,
    art.width * scale,
    art.height * scale,
  );

  ctx.fillStyle = c.house.ink;
  ctx.font = `600 66px ${FONT}`;
  ctx.fillText(c.type, 540, 1450);
  ctx.font = `32px ${FONT}`;
  ctx.fillText(`${c.house.name} House`, 540, 1510);
  ctx.fillStyle = INK;
  ctx.font = `36px ${FONT}`;
  ctx.fillText("A little place to be you.", 540, 1670);

  // The logo is a finishing touch: some browsers cannot decode or draw an SVG,
  // and the card is still worth keeping without it.
  try {
    const logo = await loadImage("/logos/Logo_main.svg");
    ctx.drawImage(logo, 390, 1760, 300, (300 * 215.37) / 1036.38);
  } catch {}

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Cannot export"))), "image/png"),
  );
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export default function ShareCard({ character: c }: { character: Character }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // The card is drawn as soon as the page opens, so a tap on "share" can call
  // navigator.share straight away: phones refuse a share that comes after
  // slow work, once the tap no longer counts as the user's own action.
  const [card, setCard] = useState<Blob | null>(null);

  useEffect(() => {
    let live = true;
    makeCard(c)
      .then((blob) => live && setCard(blob))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [c.type]);

  async function save(share: boolean) {
    setBusy(true);
    setMessage("");
    const name = `pawsons-${c.name.toLowerCase()}-story.png`;
    try {
      const blob = card ?? (await makeCard(c));
      const file = new File([blob], name, { type: "image/png" });
      if (share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: `My Pawson is ${c.name}` });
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
      {/* 9:16 preview of the story card */}
      <div
        style={{ background: c.house.color }}
        className="flex aspect-[9/16] w-[min(320px,100%)] flex-col items-center justify-self-center rounded-card px-5 pt-10 pb-6 text-center"
      >
        <span className="text-caption font-semibold tracking-[2px]">A LITTLE PIECE OF ME</span>
        <p lang="en" className="mt-3 text-title font-semibold text-ink">
          I feel like {c.name}.
        </p>
        <Image
          src={c.image}
          alt={`${c.name} · ${c.type}`}
          width={240}
          height={240}
          className="mt-6 mb-4 h-[230px] min-h-0 w-full object-contain"
        />
        <strong className="text-title" style={{ color: c.house.ink }}>
          {c.type}
        </strong>
        <p lang="en" className="mt-1 text-body-sm text-ink">
          {c.house.name} House
        </p>
        <p className="mt-auto text-body-sm font-semibold text-ink">pawsons</p>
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
        <p className="text-body-sm text-ink-muted">
          ภาพขนาด 1080 × 1920 พร้อมใช้ใน IG Story บันทึกภาพแล้วอัปโหลดผ่านแอป Instagram
        </p>
        <div className="mt-3 grid w-full gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => save(false)}
            className={cn(pillButton(), "max-md:w-full max-md:whitespace-normal")}
          >
            {busy ? "กำลังสร้างการ์ด…" : "ดาวน์โหลด Story Card"}
            <IconDisc>↓</IconDisc>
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
            <IconDisc>↗</IconDisc>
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
