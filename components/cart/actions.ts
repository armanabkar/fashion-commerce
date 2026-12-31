"use server";

/**
 * Cart Server Actions.
 *
 * Each action follows the same pattern:
 * 1. Validate the payload (variant exists, line id parses, quantity in range).
 * 2. Read the cookie-backed lines, apply the pure helper from lib/cart.ts.
 * 3. Write the cookie back and call `updateTag(TAGS.cart)` so the current
 *    route re-renders with the new cart (read-your-own-writes in Next 16).
 *
 * Actions never throw for user/input errors: they return a message string or
 * null, which <form> action state displays in a polite live region.
 */

import { TAGS } from "@/lib/constants";
import {
  CART_COOKIE,
  MAX_CART_QUANTITY,
  StoredCart,
  addLine,
  findVariant,
  parseLineId,
  parseStoredCart,
  removeLine,
  serializeStoredCart,
  setLineQuantity,
} from "@/lib/cart";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";

type ActionMessage = string | null;

const CART_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function readCart(): Promise<StoredCart> {
  const cookieStore = await cookies();
  return parseStoredCart(cookieStore.get(CART_COOKIE)?.value);
}

async function writeCart(cart: StoredCart): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, serializeStoredCart(cart), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: CART_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
  // `updateTag` (not `revalidateTag`) is the Next.js 16 API for
  // mutations in server actions: it expires the tag immediately and
  // refreshes the client router cache for the current route.
  updateTag(TAGS.cart);
}

export async function addItem(
  _prevState: ActionMessage,
  payload:
    | {
        variantId: string | undefined;
        productHandle: string | undefined;
      }
    | null
    | undefined
): Promise<ActionMessage> {
  // Server actions are public POST endpoints: never assume the client sent
  // the expected shape. Read fields defensively before touching cookies.
  const variantId =
    typeof payload?.variantId === "string" ? payload.variantId : undefined;
  const productHandle =
    typeof payload?.productHandle === "string"
      ? payload.productHandle
      : undefined;

  if (!variantId || !productHandle) {
    return "Please select an option before adding this item to your cart.";
  }

  if (!findVariant(productHandle, variantId)) {
    return "Error adding item to cart";
  }

  try {
    const cart = await readCart();
    await writeCart({
      lines: addLine(cart.lines, productHandle, variantId),
    });
    return null;
  } catch (error) {
    console.error("Failed to add item to cart:", error);
    return "Error adding item to cart";
  }
}

export async function removeItem(
  _prevState: ActionMessage,
  lineId: string
): Promise<ActionMessage> {
  const parsed = typeof lineId === "string" ? parseLineId(lineId) : undefined;
  if (!parsed) return "Error removing item from cart";

  try {
    const cart = await readCart();
    await writeCart({
      lines: removeLine(cart.lines, parsed.handle, parsed.variantId),
    });
    return null;
  } catch (error) {
    console.error("Failed to remove item from cart:", error);
    return "Error removing item from cart";
  }
}

export async function updateItemQuantity(
  _prevState: ActionMessage,
  payload:
    | {
        lineId: string;
        quantity: number;
      }
    | null
    | undefined
): Promise<ActionMessage> {
  const lineId =
    typeof payload?.lineId === "string" ? payload.lineId : undefined;
  const parsed = lineId ? parseLineId(lineId) : undefined;
  if (!parsed) return "Error updating item quantity";

  const quantity = payload?.quantity;
  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > MAX_CART_QUANTITY
  ) {
    return "Invalid quantity";
  }

  try {
    const cart = await readCart();
    await writeCart({
      lines: setLineQuantity(
        cart.lines,
        parsed.handle,
        parsed.variantId,
        quantity
      ),
    });
    return null;
  } catch (error) {
    console.error("Failed to update item quantity:", error);
    return "Error updating item quantity";
  }
}
