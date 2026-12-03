"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { TrashIcon } from "@phosphor-icons/react";
import { startCheckout } from "@/app/[lang]/shop/actions";
import { PicturePlaceholder } from "@/components/picture-placeholder";
import { pillButton, textLink } from "@/components/pill-button";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { Bone } from "@/components/states";
import { MAX_QTY } from "@/lib/shop/cart";
import { useCart, useHydrated } from "@/lib/shop/cart-store";
import { parseCode } from "@/lib/shop/discounts";
import { productImageUrl } from "@/lib/shop/images";
import { checkoutMessage } from "@/lib/shop/messages";
import { formatBaht } from "@/lib/shop/money";
import { parseQuote, type Quote, type QuoteLine } from "@/lib/shop/types";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";

const field =
  "min-h-12 w-full rounded-full border border-ink/10 bg-paper px-4 text-body text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green";

function LinePicture({ line }: { line: QuoteLine }) {
  const src = productImageUrl(line.image_path);
  return (
    <Link
      href={`/shop/${line.slug}`}
      tabIndex={-1}
      aria-hidden="true"
      className="relative size-20 shrink-0 overflow-hidden rounded-tile bg-paper-soft md:size-24"
    >
      {src ? (
        <Image src={src} alt="" fill sizes="96px" className="object-cover" />
      ) : (
        <PicturePlaceholder className="size-1/3" />
      )}
    </Link>
  );
}

/** The cart: prices, stock and discounts come from shop_quote; the browser holds only slugs and quantities. */
export function CartView() {
  const hydrated = useHydrated();
  const { items, setQty, remove, clear } = useCart();
  const supabase = useMemo(() => createClient(), []);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [failed, setFailed] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [codeNote, setCodeNote] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const sequence = useRef(0);
  const { lang, tr } = useT();

  // Ask the database what this cart costs now. A stale answer is dropped by the sequence number.
  useEffect(() => {
    if (!hydrated) return;
    if (items.length === 0) {
      setQuote(null);
      return;
    }
    if (!supabase) return;
    const mine = ++sequence.current;
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc("shop_quote", {
        p_items: items,
        p_code: appliedCode ?? undefined,
      });
      if (mine !== sequence.current) return;
      const parsed = error ? null : parseQuote(data);
      // The quote names products in Thai; in English, use their English names where they have one.
      if (parsed && lang === "en" && parsed.lines.length > 0) {
        const { data: names } = await supabase
          .from("shop_products")
          .select("slug, title_en")
          .in(
            "slug",
            parsed.lines.map((line) => line.slug),
          );
        if (mine !== sequence.current) return;
        const english = new Map((names ?? []).map((n) => [n.slug, n.title_en?.trim()]));
        parsed.lines = parsed.lines.map((line) => ({
          ...line,
          title: english.get(line.slug) || line.title,
        }));
      }
      setQuote(parsed);
      setFailed(parsed === null);
    }, 200);
    return () => clearTimeout(timer);
  }, [items, appliedCode, hydrated, supabase, refresh, lang]);

  // Fix the cart to match the shelf: sold out and withdrawn products leave, short ones shrink.
  useEffect(() => {
    if (!quote) return;
    let changed = false;
    for (const line of quote.lines) {
      if (!line.ok) {
        changed = true;
        setQty(line.slug, Math.min(line.quantity, line.available));
      }
    }
    for (const slug of quote.missing) {
      changed = true;
      remove(slug);
    }
    if (changed)
      setNotice(
        tr("ปรับตะกร้าตามของที่เหลืออยู่แล้ว", "Your cart was updated to match what is left."),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote]);

  // Coming back from Stripe with the back button restores this page as it was.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPaying(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  function applyCode() {
    const parsed = parseCode(codeInput);
    if (parsed.kind === "bad") {
      setAppliedCode(null);
      setCodeNote(
        tr(
          "โค้ดนี้ใช้ไม่ได้ ลองตรวจตัวสะกดอีกครั้งนะ",
          "This code does not work. Check the spelling.",
        ),
      );
      return;
    }
    setCodeNote(null);
    setAppliedCode(parsed.kind === "ok" ? parsed.code : null);
  }

  async function pay() {
    if (paying) return;
    setPaying(true);
    setProblem(null);
    try {
      const result = await startCheckout({ items, code: appliedCode });
      if (result.ok) {
        // The order is placed and its stock held: the cart is done. Coming back from Stripe
        // lands on the order page, where payment can be resumed or cancelled.
        clear();
        window.location.assign(result.url);
        return;
      }
      if (result.reason === "not_signed_in") {
        window.location.assign("/auth/google?next=%2Fshop%2Fcart");
        return;
      }
      setProblem(checkoutMessage(result.reason, lang));
      if (result.reason === "unavailable" || result.reason === "invalid_code") {
        setRefresh((n) => n + 1);
      }
    } catch {
      setProblem(checkoutMessage("error", lang));
    }
    setPaying(false);
  }

  if (!hydrated) {
    return (
      <div className="grid gap-3" aria-hidden="true">
        <Bone className="h-28 w-full rounded-card-sm" />
        <Bone className="h-28 w-full rounded-card-sm" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
        <p className="text-lead font-semibold">{tr("ตะกร้ายังว่างอยู่", "Your cart is empty")}</p>
        <p className="text-body-sm text-ink-muted">
          {tr(
            "ลองเลือกสติ๊กเกอร์หรือโปสการ์ดจากเพื่อน ๆ ดูนะ",
            "Pick some stickers or postcards from the friends.",
          )}
        </p>
        <Link href="/shop" className={pillButton({ variant: "secondary", size: "sm" })}>
          {tr("ไปเลือกของ", "Go shopping")}
        </Link>
      </div>
    );
  }

  if (!supabase || failed) {
    return (
      <div className="grid justify-items-center gap-3 rounded-card-sm bg-paper-soft px-6 py-12 text-center">
        <p className="text-lead font-semibold">
          {tr("ดูราคาตะกร้าไม่ได้ตอนนี้", "Cannot price your cart right now")}
        </p>
        <p className="text-body-sm text-ink-muted">
          {tr(
            "ของในตะกร้ายังอยู่ ลองอีกครั้งในอีกสักครู่นะ",
            "Your items are still here. Try again in a moment.",
          )}
        </p>
        {supabase ? (
          <button
            type="button"
            onClick={() => setRefresh((n) => n + 1)}
            className={pillButton({ variant: "secondary", size: "sm" })}
          >
            {tr("ลองอีกครั้ง", "Try again")}
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:gap-8">
      <div className="grid gap-3">
        {notice ? (
          <p
            role="status"
            className="rounded-card-sm bg-paper-soft px-4 py-3 text-body-sm text-ink-soft"
          >
            {notice}
          </p>
        ) : null}
        {quote === null ? (
          <div className="grid gap-3" aria-hidden="true">
            {items.map((item) => (
              <Bone key={item.slug} className="h-28 w-full rounded-card-sm" />
            ))}
          </div>
        ) : (
          <ul className="grid gap-3">
            {quote.lines.map((line) => (
              <li
                key={line.slug}
                data-testid="cart-line"
                className="flex gap-3 rounded-card-sm bg-cream p-3 md:gap-4 md:p-4"
              >
                <LinePicture line={line} />
                <div className="grid min-w-0 flex-1 content-start gap-2">
                  <Link
                    href={`/shop/${line.slug}`}
                    className="line-clamp-2 text-body font-bold wrap-break-word"
                  >
                    {line.title}
                  </Link>
                  <p className="text-body-sm text-ink-muted">
                    {tr(
                      `${formatBaht(line.unit_price_satang)} ต่อชิ้น`,
                      `${formatBaht(line.unit_price_satang)} each`,
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <QuantityStepper
                      value={line.quantity}
                      max={Math.max(1, Math.min(MAX_QTY, line.available))}
                      onChange={(value) => setQty(line.slug, value)}
                      label={tr(`จำนวน ${line.title}`, `Quantity of ${line.title}`)}
                    />
                    <span className="text-body font-bold">
                      {formatBaht(line.line_total_satang)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={tr(
                    `เอา ${line.title} ออกจากตะกร้า`,
                    `Remove ${line.title} from cart`,
                  )}
                  onClick={() => remove(line.slug)}
                  className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                >
                  <TrashIcon size={20} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside
        data-testid="cart-summary"
        className="grid gap-4 rounded-card-sm bg-cream p-4 md:sticky md:top-24 md:p-5"
      >
        <h2 className="text-title">{tr("สรุปยอด", "Summary")}</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            applyCode();
          }}
          className="grid gap-2"
        >
          <label htmlFor="cart-code" className="text-body-sm font-semibold">
            {tr("โค้ดส่วนลด", "Discount code")}
          </label>
          <div className="flex gap-2">
            <input
              id="cart-code"
              value={codeInput}
              onChange={(event) => setCodeInput(event.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              placeholder={tr("เช่น WELCOME10", "e.g. WELCOME10")}
              className={field}
            />
            <button type="submit" className={pillButton({ variant: "secondary", size: "sm" })}>
              {tr("ใช้โค้ด", "Apply")}
            </button>
          </div>
          {codeNote || quote?.code_error ? (
            <p role="alert" className="text-body-sm text-danger-ink">
              {codeNote ??
                (quote?.code_error === "login_required"
                  ? tr(
                      "เข้าสู่ระบบก่อน แล้วค่อยใช้โค้ดส่วนลดได้นะ",
                      "Sign in first, then you can use a discount code.",
                    )
                  : tr(
                      "โค้ดนี้ใช้ไม่ได้ อาจหมดอายุหรือใช้ครบแล้ว",
                      "This code does not work. It may have expired or been used up.",
                    ))}
            </p>
          ) : null}
        </form>
        <dl className="grid gap-2 text-body">
          <div className="flex justify-between gap-3">
            <dt>{tr("ยอดสินค้า", "Subtotal")}</dt>
            <dd>{quote ? formatBaht(quote.subtotal_satang) : "…"}</dd>
          </div>
          {quote && quote.discount_satang > 0 ? (
            <div data-testid="cart-discount" className="flex justify-between gap-3 text-green-ink">
              <dt>
                {tr("ส่วนลด", "Discount")} ({quote.code}){" "}
                <button
                  type="button"
                  onClick={() => {
                    setCodeInput("");
                    setAppliedCode(null);
                  }}
                  className={textLink}
                >
                  {tr("เอาออก", "Remove")}
                </button>
              </dt>
              <dd>-{formatBaht(quote.discount_satang)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-3">
            <dt>{tr("ค่าส่ง", "Shipping")}</dt>
            <dd>{tr("ส่งฟรี", "Free")}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-3 text-lead font-bold">
            <dt>{tr("ยอดสุทธิ", "Total")}</dt>
            <dd data-testid="cart-total">{quote ? formatBaht(quote.total_satang) : "…"}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={pay}
          aria-busy={paying}
          className={pillButton({ size: "md" })}
        >
          {paying ? tr("กำลังเปิดหน้าชำระเงิน…", "Opening checkout…") : tr("ชำระเงิน", "Pay")}
        </button>
        {problem ? (
          <p role="alert" className="text-body-sm text-danger-ink">
            {problem}
          </p>
        ) : null}
        <p className="text-caption text-ink-muted">
          {tr(
            "ชำระด้วยบัตรหรือ PromptPay ที่ Stripe ยังไม่มีการตัดเงินจนกว่าจะยืนยันที่หน้านั้น",
            "Pay by card or PromptPay on Stripe. Nothing is charged until you confirm there.",
          )}
        </p>
      </aside>
    </div>
  );
}
