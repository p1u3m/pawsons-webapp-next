import { test, expect } from "@playwright/test";
import {
  addToCart,
  cartCount,
  isSlug,
  parseCart,
  quantityOf,
  removeFromCart,
  roomFor,
  serializeCart,
  setQuantity,
} from "../src/lib/shop/cart";
import { parseCode } from "../src/lib/shop/discounts";
import { kindLabel } from "../src/lib/shop/kinds";
import { formatBaht } from "../src/lib/shop/money";
import { parseQuote } from "../src/lib/shop/types";

test("formatBaht shows whole baht plainly and keeps satang when there are any", () => {
  expect(formatBaht(5900)).toBe("฿59");
  expect(formatBaht(1000)).toBe("฿10");
  expect(formatBaht(17730)).toBe("฿177.30");
  expect(formatBaht(0)).toBe("฿0");
});

test("kindLabel names the known kinds and falls back to the code", () => {
  expect(kindLabel("sticker")).toBe("สติ๊กเกอร์");
  expect(kindLabel("postcard")).toBe("โปสการ์ด");
  expect(kindLabel("keyring")).toBe("keyring");
});

test("isSlug accepts only lower-case product slugs", () => {
  for (const ok of ["infp-sticker", "a", "x1-2"]) expect(isSlug(ok), ok).toBe(true);
  for (const bad of ["", "-a", "A", "a b", "a/b", "a".repeat(61), 5, null, undefined]) {
    expect(isSlug(bad), String(bad)).toBe(false);
  }
});

test("parseCart repairs whatever was stored", () => {
  expect(parseCart(null)).toEqual([]);
  expect(parseCart("nope")).toEqual([]);
  expect(parseCart({ slug: "a", quantity: 1 })).toEqual([]);
  expect(parseCart([{ slug: "a-b", quantity: 2 }])).toEqual([{ slug: "a-b", quantity: 2 }]);
  // bad entries are dropped
  expect(
    parseCart([
      { slug: "ok", quantity: 1 },
      { slug: "Bad Slug", quantity: 1 },
      { slug: "neg", quantity: -1 },
      { slug: "zero", quantity: 0 },
      { slug: "frac", quantity: 1.5 },
      { slug: "str", quantity: "2" },
      null,
      7,
      [],
    ]),
  ).toEqual([{ slug: "ok", quantity: 1 }]);
  // duplicates merge and quantities are capped at 10
  expect(
    parseCart([
      { slug: "a", quantity: 6 },
      { slug: "a", quantity: 6 },
    ]),
  ).toEqual([{ slug: "a", quantity: 10 }]);
  expect(parseCart([{ slug: "a", quantity: 999 }])).toEqual([{ slug: "a", quantity: 10 }]);
  // at most 50 lines
  const many = Array.from({ length: 80 }, (_, i) => ({ slug: `p${i}`, quantity: 1 }));
  expect(parseCart(many)).toHaveLength(50);
});

test("cart changes return new carts and never go past 10 or below 1", () => {
  let cart = addToCart([], "a", 2);
  cart = addToCart(cart, "b", 1);
  cart = addToCart(cart, "a", 3);
  expect(cart).toEqual([
    { slug: "a", quantity: 5 },
    { slug: "b", quantity: 1 },
  ]);
  expect(cartCount(cart)).toBe(6);
  expect(quantityOf(cart, "a")).toBe(5);
  expect(quantityOf(cart, "zzz")).toBe(0);
  expect(setQuantity(cart, "a", 99)).toEqual([
    { slug: "a", quantity: 10 },
    { slug: "b", quantity: 1 },
  ]);
  expect(setQuantity(cart, "a", 0)).toEqual([{ slug: "b", quantity: 1 }]);
  expect(setQuantity(cart, "nope", 3)).toEqual(cart);
  expect(removeFromCart(cart, "b")).toEqual([{ slug: "a", quantity: 5 }]);
  expect(JSON.parse(serializeCart(cart))).toEqual(cart);
  expect(cart).toHaveLength(2); // the original was not changed
});

test("roomFor says how many more can still be added", () => {
  expect(roomFor(25, 0)).toBe(10);
  expect(roomFor(25, 4)).toBe(6);
  expect(roomFor(3, 0)).toBe(3);
  expect(roomFor(3, 3)).toBe(0);
  expect(roomFor(0, 0)).toBe(0);
  expect(roomFor(5, 9)).toBe(0);
});

test("parseCode tells no code, a good code and a mistyped one apart", () => {
  expect(parseCode(undefined)).toEqual({ kind: "none" });
  expect(parseCode(null)).toEqual({ kind: "none" });
  expect(parseCode("   ")).toEqual({ kind: "none" });
  expect(parseCode(" welcome10 ")).toEqual({ kind: "ok", code: "WELCOME10" });
  for (const bad of ["ab", "has space", "x".repeat(33), "ลด10", "a;b", 5]) {
    expect(parseCode(bad), String(bad)).toEqual({ kind: "bad" });
  }
});

test("parseQuote accepts the quote the database returns and refuses anything else", () => {
  const raw = {
    error: null,
    lines: [
      {
        slug: "infp-sticker",
        title: "INFP",
        kind: "sticker",
        character_type: "INFP",
        image_path: null,
        unit_price_satang: 5900,
        quantity: 2,
        available: 25,
        ok: true,
        line_total_satang: 11800,
      },
    ],
    missing: ["gone"],
    subtotal_satang: 11800,
    discount_satang: 1180,
    total_satang: 10620,
    code: "ABC",
    code_error: null,
  };
  const quote = parseQuote(raw);
  expect(quote?.lines[0].slug).toBe("infp-sticker");
  expect(quote?.missing).toEqual(["gone"]);
  expect(quote?.total_satang).toBe(10620);
  expect(quote?.code).toBe("ABC");
  expect(parseQuote({ ...raw, code_error: "invalid_code", code: null })?.code_error).toBe(
    "invalid_code",
  );
  expect(parseQuote({ ...raw, error: "invalid_items" })?.error).toBe("invalid_items");
  for (const bad of [
    null,
    "x",
    [],
    {},
    { ...raw, total_satang: "1" },
    { ...raw, lines: [{ slug: 1 }] },
  ]) {
    expect(parseQuote(bad)).toBeNull();
  }
});
