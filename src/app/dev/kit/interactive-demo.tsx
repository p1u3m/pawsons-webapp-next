"use client";

import { useRef, useState } from "react";
import {
  CaretLeftIcon,
  ListIcon,
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  XIcon,
} from "@phosphor-icons/react";
import { CharacterTile } from "@/components/character-ui";
import { dialogClass } from "@/components/collect/book-styles";
import { floatingButton } from "@/components/finch/finch-shared";
import { FinchChip, FinchSectionTitle } from "@/components/finch/finch-ui";
import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { SnapStrip } from "@/components/finch/snap-strip";
import { Field, kitButton, kitCheck, kitField } from "@/components/kit/kit";
import { SortButton } from "@/components/kit/sort-button";
import { ChipLink } from "@/components/paper-ui";
import { QuizProgress } from "@/components/quiz/quiz-progress";
import { choice, idle, picked } from "@/components/quiz/quiz-ui";
import { SelectField } from "@/components/select-field";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { characters } from "@/lib/data";
import { cn } from "@/lib/utils";

const SORTS = [
  { key: "featured", label: "แนะนำ" },
  { key: "new", label: "ใหม่ล่าสุด" },
  { key: "price", label: "ราคาต่ำไปสูง" },
] as const;
const KINDS = [
  { key: "all", label: "ทั้งหมด" },
  { key: "plush", label: "ตุ๊กตา" },
  { key: "postcard", label: "โปสการ์ด" },
] as const;

/** Search, text fields, menus, a quantity and checkboxes, as the shop, cart and account use them. */
export function FormsDemo() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("featured");
  const [kind, setKind] = useState<(typeof KINDS)[number]["key"]>("all");
  const [qty, setQty] = useState(1);
  return (
    <div className="grid gap-5">
      <div className="relative">
        <MagnifyingGlassIcon
          size={20}
          weight="bold"
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
        />
        <input
          type="search"
          aria-label="ค้นหาสินค้า"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหา เช่น INFP, โปสการ์ด"
          className={cn(kitField, "pr-12 pl-11")}
        />
        {query ? (
          <button
            type="button"
            aria-label="ล้างคำค้น"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:text-ink"
          >
            <XIcon size={18} weight="bold" aria-hidden />
          </button>
        ) : null}
      </div>
      <Field label="ชื่อที่แสดง" hint="เพื่อน ๆ จะเห็นชื่อนี้ในการ์ดแชร์">
        <input className={kitField} placeholder="เช่น มิ้นท์" />
      </Field>
      <Field label="โค้ดส่วนลด" error="โค้ดนี้หมดอายุแล้ว">
        <input className={kitField} defaultValue="WELCOME10" aria-invalid />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <SelectField stacked label="หมวด" value={kind} options={KINDS} onChange={setKind} />
        <SelectField stacked label="เรียงตาม" value={sort} options={SORTS} onChange={setSort} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-body-sm font-bold text-ink">จำนวน</span>
        <QuantityStepper value={qty} max={5} onChange={setQty} />
      </div>
      <div className="grid gap-3">
        <label className="flex items-center gap-3 text-body text-ink">
          <input type="checkbox" defaultChecked className={kitCheck} />
          คืนสินค้าเข้าสต็อก
        </label>
        <label className="flex items-center gap-3 text-body text-ink">
          <input type="checkbox" className={kitCheck} />
          รับข่าวของใหม่ทางอีเมล
        </label>
      </div>
    </div>
  );
}

/** One quiz step: progress, the question and its two answers. */
export function QuizDemo() {
  const [selected, setSelected] = useState<number>();
  const options = ["วางแผนไว้ก่อนทุกอย่าง", "ไปดูหน้างานแล้วค่อยว่ากัน"];
  return (
    <div className="grid gap-2">
      <QuizProgress step={2} total={7} onBack={() => {}} />
      <p className="text-title font-bold text-ink">เที่ยวกับเพื่อนครั้งหน้า คุณจะ...</p>
      <fieldset className="mt-2 grid gap-3">
        <legend className="sr-only">เลือกคำตอบที่ตรงกับคุณ</legend>
        {options.map((label, i) => (
          <label key={label} className={cn(choice, selected === i ? picked : idle)}>
            <input
              type="radio"
              name="kit-quiz"
              className="size-5 shrink-0 accent-(--finch-bar)"
              checked={selected === i}
              onChange={() => setSelected(i)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        disabled={selected === undefined}
        className={cn(kitButton(), "mt-4 justify-self-end")}
      >
        ข้อต่อไป
      </button>
    </div>
  );
}

/** A dialog in the cream panel the collection book uses; the button opens it. */
export function DialogDemo() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={cn(kitButton({ tone: "white" }), "justify-self-start")}
      >
        เปิดหน้าต่าง
      </button>
      <dialog
        ref={ref}
        aria-labelledby="kit-dialog-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
        className={dialogClass}
      >
        <div className="grid justify-items-center gap-3 p-6 text-center">
          <button
            type="button"
            aria-label="ปิด"
            onClick={() => ref.current?.close()}
            className="justify-self-end rounded-full p-2 text-ink"
          >
            <XIcon aria-hidden weight="bold" className="size-5" />
          </button>
          <FluentEmoji name="trophy" size={72} />
          <h2 id="kit-dialog-title" className="text-title font-bold">
            ได้ของใหม่แล้ว
          </h2>
          <p className="text-body text-ink-muted">อ่านครบ 5 เรื่องของ Caine</p>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className={cn(kitButton({ size: "lg" }), "mt-2")}
          >
            เก็บเข้าสมุด
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Corner buttons, filter chips, a section title with "see all", and the swipe strip. */
export function NavigationDemo() {
  const [chip, setChip] = useState("ทั้งหมด");
  const chips = ["ทั้งหมด", "ตุ๊กตา", "แก้วมัค", "โปสการ์ด"];
  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="เมนู" className={floatingButton}>
          <ListIcon size={22} weight="bold" aria-hidden />
        </button>
        <button type="button" aria-label="ย้อนกลับ" className={floatingButton}>
          <CaretLeftIcon size={22} weight="bold" aria-hidden />
        </button>
        <button type="button" aria-label="ตะกร้า" className={cn(floatingButton, "ml-auto")}>
          <ShoppingBagIcon size={22} weight="bold" aria-hidden />
        </button>
      </div>
      <div className="grid gap-2">
        <p className="px-1 text-caption font-bold text-ink-muted">ชิปกรอง</p>
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <FinchChip key={c} active={chip === c} onClick={() => setChip(c)}>
              {c}
            </FinchChip>
          ))}
        </div>
      </div>
      <FinchSectionTitle action={<ChipLink href="#">ดูทั้งหมด</ChipLink>}>
        เพื่อนตัวน้อย
      </FinchSectionTitle>
      <SnapStrip title="เลื่อนดูเพื่อน ๆ">
        {characters.slice(0, 8).map((c) => (
          <li key={c.type}>
            <CharacterTile character={c} />
          </li>
        ))}
      </SnapStrip>
    </div>
  );
}

const SHOP_SORTS = [
  { key: "featured", label: "แนะนำ" },
  { key: "new", label: "ใหม่ล่าสุด" },
  { key: "low", label: "ราคาต่ำไปสูง" },
  { key: "high", label: "ราคาสูงไปต่ำ" },
] as const;

/** The shop's toolbar on a phone: kind chips that scroll sideways, then the count and the sort. */
export function SortDemo() {
  const [sort, setSort] = useState<(typeof SHOP_SORTS)[number]["key"]>("featured");
  const [kind, setKind] = useState("ทั้งหมด");
  const kinds = ["ทั้งหมด", "ตุ๊กตา", "แก้วมัค", "โปสการ์ด", "สติ๊กเกอร์"];
  return (
    <div className="grid gap-3">
      <div role="group" aria-label="กรองตามชนิด" className="finch-snap -mx-4 px-4">
        {kinds.map((k) => (
          <FinchChip key={k} active={kind === k} onClick={() => setKind(k)}>
            {k}
          </FinchChip>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="px-1 text-body-sm text-ink-muted">28 รายการ</span>
        <SortButton value={sort} options={SHOP_SORTS} onChange={setSort} />
      </div>
    </div>
  );
}
