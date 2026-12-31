import { DEFAULT_OPTION } from "./constants";
import { getProductByHandle } from "./testData";
import type { Cart, CartItem, Money } from "./types";

/**
 * NOTE FOR FUTURE AGENTS
 * ----------------------
 * This module is intentionally framework-free (no next/headers or
 * next/cache imports) so it can be unit-tested with plain Vitest. All
 * functions are pure; cookie I/O lives in components/cart/actions.ts.
 *
 * Invariants:
 * - Quantities are positive integers, capped at MAX_CART_QUANTITY.
 * - A line id is `${handle}:${variantId}` (see lineId/parseLineId).
 * - Stored lines are de-duplicated by (handle, variantId); duplicate
 *   entries are merged and capped instead of double-counting.
 * - The cookie holds at most MAX_CART_LINES lines to stay well under the
 *   browser's ~4 KB cookie limit.
 * - buildCart re-resolves every line from lib/testData.ts and ignores
 *   unavailable products/variants, so a tampered cookie can never invent
 *   a price, a product, or an out-of-stock purchase.
 *
 * Cookie-backed cart storage.
 *
 * The store persists only line references ({ handle, variantId, quantity })
 * in a cookie; prices and product data are always re-resolved from the
 * catalog, so a tampered cookie can never invent prices.
 */
export const CART_COOKIE = "cart";
export const MAX_CART_QUANTITY = 999;
export const MAX_CART_LINES = 50;

export type CartLineCookie = {
  handle: string;
  variantId: string;
  quantity: number;
};

export type StoredCart = {
  lines: CartLineCookie[];
};

const isCartLine = (value: unknown): value is CartLineCookie => {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Partial<CartLineCookie>;
  return (
    typeof line.handle === "string" &&
    typeof line.variantId === "string" &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0 &&
    line.quantity <= MAX_CART_QUANTITY
  );
};

export const lineId = (line: CartLineCookie): string =>
  `${line.handle}:${line.variantId}`;

export const parseLineId = (
  id: string
): { handle: string; variantId: string } | undefined => {
  const separator = id.indexOf(":");
  if (separator <= 0 || separator === id.length - 1) return undefined;
  return {
    handle: id.slice(0, separator),
    variantId: id.slice(separator + 1),
  };
};

/**
 * Filters invalid entries, merges duplicate lines (summing quantities up
 * to MAX_CART_QUANTITY) and caps the number of lines. Used by both
 * `parseStoredCart` and `buildCart` so invariants hold even when a caller
 * passes raw/legacy arrays directly.
 */
const normalizeLines = (input: unknown): CartLineCookie[] => {
  if (!Array.isArray(input)) return [];

  const lines: CartLineCookie[] = [];
  const indexByLineId = new Map<string, number>();

  for (const value of input) {
    if (!isCartLine(value)) continue;

    const key = lineId(value);
    const existingIndex = indexByLineId.get(key);

    if (existingIndex === undefined) {
      if (lines.length >= MAX_CART_LINES) continue;
      indexByLineId.set(key, lines.length);
      lines.push({ ...value });
      continue;
    }

    const existing = lines[existingIndex];
    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + value.quantity,
        MAX_CART_QUANTITY
      );
    }
  }

  return lines;
};

export const parseStoredCart = (raw: string | undefined | null): StoredCart => {
  if (!raw) return { lines: [] };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { lines: [] };
    return { lines: normalizeLines((parsed as Partial<StoredCart>).lines) };
  } catch {
    return { lines: [] };
  }
};

export const serializeStoredCart = (cart: StoredCart): string =>
  JSON.stringify(cart);

export const addLine = (
  lines: CartLineCookie[],
  handle: string,
  variantId: string
): CartLineCookie[] => {
  const existing = lines.find(
    (line) => line.handle === handle && line.variantId === variantId
  );

  if (!existing) {
    // Silently ignore new lines once the storage cap is reached; the
    // existing cart stays valid and under the cookie size limit.
    if (lines.length >= MAX_CART_LINES) return lines;
    return [...lines, { handle, variantId, quantity: 1 }];
  }

  if (existing.quantity >= MAX_CART_QUANTITY) return lines;

  return lines.map((line) =>
    line === existing
      ? {
          ...line,
          quantity: Math.min(line.quantity + 1, MAX_CART_QUANTITY),
        }
      : line
  );
};

export const removeLine = (
  lines: CartLineCookie[],
  handle: string,
  variantId: string
): CartLineCookie[] =>
  lines.filter(
    (line) => !(line.handle === handle && line.variantId === variantId)
  );

export const setLineQuantity = (
  lines: CartLineCookie[],
  handle: string,
  variantId: string,
  quantity: number
): CartLineCookie[] => {
  if (
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > MAX_CART_QUANTITY
  )
    return lines;
  if (quantity === 0) return removeLine(lines, handle, variantId);

  return lines.map((line) =>
    line.handle === handle && line.variantId === variantId
      ? { ...line, quantity }
      : line
  );
};

/**
 * True when the catalog has a purchasable variant with this id.
 * Both the product and the variant must be availableForSale so sold-out
 * items can neither be added to nor remain in the cart.
 */
export const findVariant = (handle: string, variantId: string) => {
  const product = getProductByHandle(handle);
  if (!product || !product.availableForSale) return undefined;

  const variant = product.variants.find(
    (item) => item.id === variantId && item.availableForSale
  );
  return variant ? { product, variant } : undefined;
};

const money = (amount: number, currencyCode: string): Money => ({
  amount: amount.toFixed(2),
  currencyCode,
});

/**
 * Builds the storefront `Cart` shape from stored lines, skipping any
 * line whose product/variant no longer exists or is unavailable. Returns
 * `undefined` for an empty cart (the modal/checkout render their empty
 * states).
 */
export const buildCart = (lines: CartLineCookie[]): Cart | undefined => {
  const items: CartItem[] = [];
  let subtotal = 0;
  let totalQuantity = 0;
  let currencyCode = "USD";

  for (const line of normalizeLines(lines)) {
    const found = findVariant(line.handle, line.variantId);
    if (!found) continue;

    const { product, variant } = found;
    currencyCode = variant.price.currencyCode;
    const lineTotal = Number.parseFloat(variant.price.amount) * line.quantity;
    subtotal += lineTotal;
    totalQuantity += line.quantity;

    const title =
      variant.selectedOptions.map((option) => option.value).join(" / ") ||
      DEFAULT_OPTION;

    items.push({
      id: lineId(line),
      quantity: line.quantity,
      cost: {
        totalAmount: money(lineTotal, variant.price.currencyCode),
      },
      merchandise: {
        id: variant.id,
        title,
        selectedOptions: variant.selectedOptions,
        product,
      },
    });
  }

  if (items.length === 0) return undefined;

  return {
    id: "cookie-cart",
    checkoutUrl: "/checkout",
    cost: {
      subtotalAmount: money(subtotal, currencyCode),
      totalAmount: money(subtotal, currencyCode),
      totalTaxAmount: money(0, currencyCode),
    },
    lines: items,
    totalQuantity,
  };
};
