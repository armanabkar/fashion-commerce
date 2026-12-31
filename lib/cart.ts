import { DEFAULT_OPTION, LOW_STOCK_THRESHOLD } from "./constants";
import { getProductByHandle } from "./testData";
import type { Cart, CartItem, Money, Product, ProductVariant } from "./types";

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
 * - buildCart re-resolves every line against the catalog and ignores
 *   unavailable products/variants, so a tampered cookie can never invent
 *   a price, a product, or an out-of-stock purchase. The resolver defaults
 *   to the demo catalog (`lib/testData.ts`); server code passes one backed
 *   by `lib/data` so the configured backend stays the source of truth.
 * - Quantities are capped at a variant's `quantityAvailable` when the
 *   catalog tracks stock; lines are dropped at zero stock.
 * - The cookie may carry one `promoCode`. The discount percentage and tax
 *   rate are never stored client-side — server code resolves them via the
 *   data layer (`resolveCart`) and passes them to `buildCart` as pricing,
 *   so a tampered cookie cannot invent a discount either.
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
  /** Canonical upper-case promo code, resolved server-side per request. */
  promoCode?: string;
};

const PROMO_CODE_PATTERN = /^[A-Z0-9_-]{3,32}$/;

/** Normalizes a raw promo code (trim + upper-case) or returns undefined. */
export const normalizePromoCode = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const code = value.trim().toUpperCase();
  return PROMO_CODE_PATTERN.test(code) ? code : undefined;
};

export const withPromoCode = (
  cart: StoredCart,
  promoCode: string | undefined
): StoredCart =>
  promoCode ? { lines: cart.lines, promoCode } : { lines: cart.lines };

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
    const promoCode = normalizePromoCode(
      (parsed as Partial<StoredCart>).promoCode
    );
    return withPromoCode(
      { lines: normalizeLines((parsed as Partial<StoredCart>).lines) },
      promoCode
    );
  } catch {
    return { lines: [] };
  }
};

export const serializeStoredCart = (cart: StoredCart): string =>
  JSON.stringify(cart);

export const addLine = (
  lines: CartLineCookie[],
  handle: string,
  variantId: string,
  quantity = 1,
  maxQuantity: number = MAX_CART_QUANTITY
): CartLineCookie[] => {
  const cap = Math.max(0, Math.min(maxQuantity, MAX_CART_QUANTITY));
  if (!Number.isInteger(quantity) || quantity < 1 || cap < 1) return lines;

  const existing = lines.find(
    (line) => line.handle === handle && line.variantId === variantId
  );

  if (!existing) {
    // Silently ignore new lines once the storage cap is reached; the
    // existing cart stays valid and under the cookie size limit.
    if (lines.length >= MAX_CART_LINES) return lines;
    return [...lines, { handle, variantId, quantity: Math.min(quantity, cap) }];
  }

  if (existing.quantity >= cap) return lines;

  return lines.map((line) =>
    line === existing
      ? {
          ...line,
          quantity: Math.min(line.quantity + quantity, cap),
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
  quantity: number,
  maxQuantity: number = MAX_CART_QUANTITY
): CartLineCookie[] => {
  if (
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > MAX_CART_QUANTITY ||
    quantity > maxQuantity
  )
    return lines;
  if (quantity === 0) return removeLine(lines, handle, variantId);

  return lines.map((line) =>
    line.handle === handle && line.variantId === variantId
      ? { ...line, quantity }
      : line
  );
};

/** Resolves a product by handle; defaults to the demo catalog. */
export type ProductResolver = (handle: string) => Product | undefined;

/**
 * A variant is purchasable when it is marked available for sale and —
 * when the catalog tracks stock — at least one unit remains.
 */
export const isVariantInStock = (variant: ProductVariant): boolean =>
  variant.availableForSale &&
  (variant.quantityAvailable === undefined || variant.quantityAvailable > 0);

/** Max units that may be carted for a variant (stock, else the global cap). */
export const stockLimit = (variant: ProductVariant): number =>
  variant.quantityAvailable === undefined
    ? MAX_CART_QUANTITY
    : Math.max(0, Math.min(variant.quantityAvailable, MAX_CART_QUANTITY));

export const isLowStock = (
  variant: ProductVariant,
  threshold: number = LOW_STOCK_THRESHOLD
): boolean =>
  variant.quantityAvailable !== undefined &&
  variant.quantityAvailable > 0 &&
  variant.quantityAvailable <= threshold;

/**
 * Finds a purchasable variant on an already-resolved product.
 * Both the product and the variant must be availableForSale (and in stock)
 * so sold-out items can neither be added to nor remain in the cart.
 */
export const findVariantInProduct = (product: Product, variantId: string) => {
  if (!product.availableForSale) return undefined;

  const variant = product.variants.find(
    (item) => item.id === variantId && isVariantInStock(item)
  );
  return variant ? { product, variant } : undefined;
};

export const findVariant = (
  handle: string,
  variantId: string,
  resolveProduct: ProductResolver = getProductByHandle
) => {
  const product = resolveProduct(handle);
  return product ? findVariantInProduct(product, variantId) : undefined;
};

const money = (amount: number, currencyCode: string): Money => ({
  amount: amount.toFixed(2),
  currencyCode,
});

const round2 = (amount: number): number =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

/**
 * Server-resolved pricing inputs. Both values come from the data layer
 * (backend tax rules / promo catalogue), never from the client.
 * Defaults keep `buildCart` a pure no-tax/no-discount helper for tests
 * and other direct callers.
 */
export type CartPricing = {
  /** Tax rate as a fraction (0.2 = 20%). Clamped to 0–1. */
  taxRate?: number;
  /** Promo discount as a whole percent (10 = 10% off the subtotal). */
  discountPercent?: number;
  promoCode?: string;
};

/**
 * Builds the storefront `Cart` shape from stored lines, skipping any
 * line whose product/variant no longer exists or is unavailable, and
 * capping quantities at tracked stock. Totals: subtotal − promo
 * discount = taxable amount; tax applies to the discounted amount;
 * total = taxable + tax (shipping is added at checkout). Returns
 * `undefined` for an empty cart (the modal/checkout render their
 * empty states).
 */
export const buildCart = (
  lines: CartLineCookie[],
  resolveProduct: ProductResolver = getProductByHandle,
  pricing: CartPricing = {}
): Cart | undefined => {
  const items: CartItem[] = [];
  let subtotal = 0;
  let totalQuantity = 0;
  let currencyCode = "USD";

  for (const line of normalizeLines(lines)) {
    const found = findVariant(line.handle, line.variantId, resolveProduct);
    if (!found) continue;

    const { product, variant } = found;
    const quantity = Math.min(line.quantity, stockLimit(variant));
    if (quantity < 1) continue;

    currencyCode = variant.price.currencyCode;
    const lineTotal = Number.parseFloat(variant.price.amount) * quantity;
    subtotal += lineTotal;
    totalQuantity += quantity;

    const title =
      variant.selectedOptions.map((option) => option.value).join(" / ") ||
      DEFAULT_OPTION;

    items.push({
      id: lineId(line),
      quantity,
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

  const discountPercent =
    pricing.discountPercent !== undefined &&
    Number.isFinite(pricing.discountPercent)
      ? Math.min(100, Math.max(0, pricing.discountPercent))
      : 0;
  const taxRate =
    pricing.taxRate !== undefined && Number.isFinite(pricing.taxRate)
      ? Math.min(1, Math.max(0, pricing.taxRate))
      : 0;

  const discount = round2((subtotal * discountPercent) / 100);
  const taxable = round2(subtotal - discount);
  const tax = round2(taxable * taxRate);
  const promoCode =
    discount > 0 ? normalizePromoCode(pricing.promoCode) : undefined;

  return {
    id: "cookie-cart",
    checkoutUrl: "/checkout",
    ...(promoCode ? { promoCode } : {}),
    cost: {
      subtotalAmount: money(round2(subtotal), currencyCode),
      discountAmount: money(discount, currencyCode),
      totalAmount: money(round2(taxable + tax), currencyCode),
      totalTaxAmount: money(tax, currencyCode),
    },
    lines: items,
    totalQuantity,
  };
};
