"use server";

/**
 * Wishlist Server Actions.
 *
 * Mirrors the cart action pattern: validate defensively (actions are
 * public POST endpoints), read/write the cookie, invalidate the
 * wishlist tag. `toggleWishlist` returns the new saved state;
 * `addWishlistItemToCart` adds the first purchasable variant of a
 * wishlisted product to the cookie cart (stock-checked server-side).
 */

import { TAGS } from "@/lib/constants";
import {
  CART_COOKIE,
  StoredCart,
  addLine,
  isVariantInStock,
  parseStoredCart,
  serializeStoredCart,
  stockLimit,
} from "@/lib/cart";
import {
  WISHLIST_COOKIE,
  isWishlisted,
  parseStoredWishlist,
  serializeStoredWishlist,
  toggleWishlistHandle,
} from "@/lib/wishlist";
import { getProductByHandle } from "@/lib/data";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function readWishlist(): Promise<string[]> {
  const cookieStore = await cookies();
  return parseStoredWishlist(cookieStore.get(WISHLIST_COOKIE)?.value).handles;
}

async function writeWishlist(handles: string[]): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(WISHLIST_COOKIE, serializeStoredWishlist({ handles }), {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
  updateTag(TAGS.wishlist);
}

export async function toggleWishlist(handle: string): Promise<boolean> {
  if (typeof handle !== "string" || !handle) return false;
  try {
    const handles = await readWishlist();
    const next = toggleWishlistHandle(handles, handle);
    await writeWishlist(next);
    return isWishlisted(next, handle);
  } catch (error) {
    console.error("Failed to toggle wishlist:", error);
    return false;
  }
}

export async function addWishlistItemToCart(
  handle: string
): Promise<string | null> {
  if (typeof handle !== "string" || !handle) {
    return "Error adding item to cart";
  }
  try {
    const product = await getProductByHandle(handle);
    const variant = product?.variants.find((item) => isVariantInStock(item));
    if (!product || !variant || !product.availableForSale) {
      return "This item is currently out of stock.";
    }

    const cookieStore = await cookies();
    const cart: StoredCart = parseStoredCart(
      cookieStore.get(CART_COOKIE)?.value
    );
    const limit = stockLimit(variant);
    const existing = cart.lines.find(
      (line) => line.handle === handle && line.variantId === variant.id
    );
    if ((existing?.quantity ?? 0) + 1 > limit) {
      return `Only ${limit} available.`;
    }
    cookieStore.set(
      CART_COOKIE,
      serializeStoredCart({
        ...cart,
        lines: addLine(cart.lines, handle, variant.id, 1, limit),
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: COOKIE_MAX_AGE,
        secure: process.env.NODE_ENV === "production",
      }
    );
    updateTag(TAGS.cart);
    return null;
  } catch (error) {
    console.error("Failed to add wishlist item to cart:", error);
    return "Error adding item to cart";
  }
}
