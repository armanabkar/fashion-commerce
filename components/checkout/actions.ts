"use server";

/**
 * Order-placement Server Action — the seam between the demo checkout and a
 * real backend.
 *
 * The client sends only contact/shipping fields. Cart lines are resolved
 * here from the httpOnly cookie and handed to `createOrder` in the data
 * layer, which (for `DATA_SOURCE=http`) POSTs them to the backend's
 * `/orders`. The backend must re-price server-side; no price ever comes
 * from the client. With the demo adapter this records nothing and simply
 * reports success, preserving the previous demo behaviour through a real
 * server round-trip.
 *
 * Like the cart actions, this never throws for user/input errors: it
 * returns a small result the form turns into a toast.
 */

import { TAGS } from "@/lib/constants";
import { CART_COOKIE, parseStoredCart, serializeStoredCart } from "@/lib/cart";
import { createOrder, resolveCart } from "@/lib/data";
import type { CreateOrderInput } from "@/lib/data";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";

export type PlaceOrderResult =
  { ok: true; orderId: string; demo: boolean } | { ok: false; message: string };

const str = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  if (typeof input !== "object" || input === null) {
    return { ok: false, message: "Invalid checkout details." };
  }

  const customer = (input as { customer?: unknown }).customer;
  const shippingAddress = (input as { shippingAddress?: unknown })
    .shippingAddress;
  if (
    typeof customer !== "object" ||
    customer === null ||
    typeof shippingAddress !== "object" ||
    shippingAddress === null
  ) {
    return { ok: false, message: "Invalid checkout details." };
  }

  const c = customer as Record<string, unknown>;
  const a = shippingAddress as Record<string, unknown>;
  const order: Omit<CreateOrderInput, "lines"> = {
    customer: { email: str(c.email), phone: str(c.phone) || undefined },
    shippingAddress: {
      firstName: str(a.firstName),
      lastName: str(a.lastName),
      address: str(a.address),
      city: str(a.city),
      state: str(a.state) || undefined,
      zipCode: str(a.zipCode),
      specialInstructions: str(a.specialInstructions) || undefined,
    },
    shippingOption: str((input as { shippingOption?: unknown }).shippingOption),
  };

  if (
    !order.customer.email.includes("@") ||
    !order.shippingAddress.firstName ||
    !order.shippingAddress.address ||
    !order.shippingAddress.city ||
    !order.shippingAddress.zipCode ||
    !order.shippingOption
  ) {
    return { ok: false, message: "Please complete the required fields." };
  }

  try {
    const cookieStore = await cookies();
    const stored = parseStoredCart(cookieStore.get(CART_COOKIE)?.value);
    const cart = await resolveCart(stored);
    if (!cart || !cart.lines.length) {
      return { ok: false, message: "Your cart is empty." };
    }

    const result = await createOrder({
      ...order,
      // Resolved (capped at stock, server-priced) lines + validated promo.
      lines: cart.lines.map((line) => ({
        handle: line.merchandise.product.handle,
        variantId: line.merchandise.id,
        quantity: line.quantity,
      })),
      promoCode: cart.promoCode,
    });

    // Clear the cart now that the order has been handed off.
    cookieStore.set(CART_COOKIE, serializeStoredCart({ lines: [] }), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      secure: process.env.NODE_ENV === "production",
    });
    updateTag(TAGS.cart);

    return { ok: true, orderId: result.id, demo: Boolean(result.demo) };
  } catch (error) {
    console.error("Failed to place order:", error);
    return {
      ok: false,
      message: "Error placing your order. Please try again.",
    };
  }
}
