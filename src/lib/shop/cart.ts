export const MAX_QTY = 10;
const MAX_LINES = 50;
const SLUG = /^[a-z0-9][a-z0-9-]{0,59}$/;

export type CartItem = { slug: string; quantity: number };

export function isSlug(raw: unknown): raw is string {
  return typeof raw === "string" && SLUG.test(raw);
}

/** Cleans whatever was stored: bad entries are dropped, duplicates merge, quantities cap at 10. */
export function parseCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const { slug, quantity } = entry as Record<string, unknown>;
    if (!isSlug(slug)) continue;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) continue;
    merged.set(slug, Math.min(MAX_QTY, (merged.get(slug) ?? 0) + Math.min(quantity, MAX_QTY)));
  }
  return [...merged].slice(0, MAX_LINES).map(([slug, quantity]) => ({ slug, quantity }));
}

export function addToCart(items: CartItem[], slug: string, quantity: number): CartItem[] {
  return parseCart([...items, { slug, quantity }]);
}

/** Sets a line to an exact quantity; below 1 removes it, above 10 stops at 10. */
export function setQuantity(items: CartItem[], slug: string, quantity: number): CartItem[] {
  if (quantity < 1) return removeFromCart(items, slug);
  return items.map((item) =>
    item.slug === slug ? { slug, quantity: Math.min(MAX_QTY, Math.floor(quantity)) } : item,
  );
}

export function removeFromCart(items: CartItem[], slug: string): CartItem[] {
  return items.filter((item) => item.slug !== slug);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function quantityOf(items: CartItem[], slug: string): number {
  return items.find((item) => item.slug === slug)?.quantity ?? 0;
}

/** How many more of a product can go in the cart: limited by stock, by 10, and by what is already there. */
export function roomFor(stock: number, inCart: number): number {
  return Math.max(0, Math.min(stock, MAX_QTY) - inCart);
}

export function serializeCart(items: CartItem[]): string {
  return JSON.stringify(items);
}
