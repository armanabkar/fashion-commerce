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
 * - buildCart re-resolves every line from lib/testData.ts, so a tampered
 *   cookie can never invent a price or a product.
 *
 * Cookie-backed cart storage.
 *
 * The store persists only line references ({ handle, variantId, quantity })
 * in a cookie; prices and product data are always re-resolved from the
 * catalog, so a tampered cookie can never invent prices. All functions
 * here are pure — reading/writing the cookie itself lives in the server
 * actions (`components/cart/actions.ts`) and server components.
 */
export const CART_COOKIE = "cart";
export const MAX_CART_QUANTITY = 999;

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

export const parseStoredCart = (
  raw: string | undefined | null
): StoredCart => {
  if (!raw) return { lines: [] };

  try {
    const parsed: unknown = JSON.parse(raw);
    const lines = (parsed as StoredCart)?.lines;
    if (!Array.isArray(lines)) return { lines: [] };
    return { lines: lines.filter(isCartLine) };
  } catch {
    return { lines: [] };
  }
};

export const serializeStoredCart = (cart: StoredCart): string =>
  JSON.stringify(cart);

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

export const addLine = (
  lines: CartLineCookie[],
  handle: string,
  variantId: string
): CartLineCookie[] => {
  const existing = lines.find(
    (line) => line.handle === handle && line.variantId === variantId
  );

  if (!existing) return [...lines, { handle, variantId, quantity: 1 }];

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

/** True when the catalog has a purchasable variant with this id. */
export const findVariant = (handle: string, variantId: string) => {
  const product = getProductByHandle(handle);
  const variant = product?.variants.find((item) => item.id === variantId);
  return product && variant ? { product, variant } : undefined;
};

const money = (amount: number, currencyCode: string): Money => ({
  amount: amount.toFixed(2),
  currencyCode,
});

/**
 * Builds the storefront `Cart` shape from stored lines, skipping any
 * line whose product/variant no longer exists. Returns `undefined`
 * for an empty cart (the modal/checkout render their empty states).
 */
export const buildCart = (lines: CartLineCookie[]): Cart | undefined => {
  const items: CartItem[] = [];
  let subtotal = 0;
  let totalQuantity = 0;
  let currencyCode = "USD";

  for (const line of lines) {
    const found = findVariant(line.handle, line.variantId);
    if (!found || line.quantity < 1) continue;

    const { product, variant } = found;
    currencyCode = variant.price.currencyCode;
    const lineTotal =
      Number.parseFloat(variant.price.amount) * line.quantity;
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
