import { LOW_STOCK_THRESHOLD } from "./constants";
import type { ProductVariant } from "./types";

/**
 * Stock helpers, split out of lib/cart.ts so Client Components can use
 * them without pulling the cart module (and its demo-catalog default
 * resolver import) into the browser bundle. lib/cart.ts re-exports
 * these for existing server-side callers/tests.
 */

/** Hard cap on units per cart line (also the cap when stock is untracked). */
export const MAX_CART_QUANTITY = 999;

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
