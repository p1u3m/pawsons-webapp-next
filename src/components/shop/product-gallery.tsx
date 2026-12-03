"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import type { GalleryImage } from "@/lib/shop/gallery";

/**
 * A square strip of pictures you can scroll or swipe (each picture snaps in place), and a row of
 * small pictures below that jump to one. Used from two pictures up; one picture needs no gallery.
 * Nothing moves by itself and nothing animates.
 */
export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  const { tr } = useT();
  const strip = useRef<HTMLUListElement>(null);

  // Keep the thumbnail in step with the picture that is mostly in view.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const slides = Array.from(el.children);
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(slides.indexOf(entry.target));
        }
      },
      { root: el, threshold: 0.6 },
    );
    slides.forEach((slide) => watcher.observe(slide));
    return () => watcher.disconnect();
  }, [images.length]);

  function show(index: number) {
    const el = strip.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "auto" });
    setActive(index);
  }

  return (
    <div className="grid gap-3">
      <ul
        ref={strip}
        aria-label={tr("รูปสินค้า", "Product pictures")}
        className="flex aspect-square snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-card-sm bg-paper-soft [scrollbar-width:none]"
      >
        {images.map((image, i) => (
          <li key={image.src} className="relative size-full shrink-0 snap-center">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              preload={i === 0}
              sizes="(max-width: 767px) 92vw, 380px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2">
        {images.map((image, i) => (
          <li key={image.src}>
            <button
              type="button"
              aria-label={tr(
                `ดูรูปที่ ${i + 1} จาก ${images.length}`,
                `Picture ${i + 1} of ${images.length}`,
              )}
              aria-pressed={active === i}
              onClick={() => show(i)}
              className="relative block size-14 overflow-hidden rounded-tile bg-paper-soft ring-2 ring-transparent aria-pressed:ring-ink"
            >
              <Image src={image.src} alt="" fill sizes="56px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
