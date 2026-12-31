"use client";

import { useState } from "react";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import Price from "@/components/price";
import Link from "next/link";
import type { Cart } from "@/lib/types";
import PromoForm from "@/components/cart/promo-form";
import CartLineItem from "@/components/cart/cart-line-item";
import { freeShippingProgress } from "@/lib/utils";

export default function CheckoutItems({
  cart,
  shippingCost,
}: {
  cart: Cart | undefined;
  shippingCost: number;
}) {
  const [isSummaryHidden, setIsSummaryHidden] = useState(true);

  const lines = cart?.lines ?? [];
  const subtotal = cart
    ? Number.parseFloat(cart.cost.subtotalAmount.amount)
    : 0;
  const discount = cart
    ? Number.parseFloat(cart.cost.discountAmount.amount)
    : 0;
  const tax = cart ? Number.parseFloat(cart.cost.totalTaxAmount.amount) : 0;
  // Don't charge shipping for an empty cart (mobile summary shows total
  // even while the order summary itself is collapsed). Orders at/above
  // the free-shipping threshold ship free regardless of method.
  const freeShipping = freeShippingProgress(
    cart?.cost.subtotalAmount.amount ?? "0",
    cart?.cost.discountAmount.amount
  ).qualified;
  const effectiveShippingCost =
    lines.length > 0 && !freeShipping ? shippingCost : 0;
  const total = subtotal - discount + effectiveShippingCost + tax;
  const currencyCode = cart?.cost.totalAmount.currencyCode ?? "USD";

  return (
    <>
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
          aria-expanded={!isSummaryHidden}
          aria-controls="order-summary"
          onClick={() => setIsSummaryHidden((hidden) => !hidden)}
        >
          <ShoppingCartIcon className="h-4" />
          {isSummaryHidden ? "Show Order Summary" : "Hide Order Summary"}
        </button>
        <Price
          className="text-lg font-semibold text-neutral-900 dark:text-neutral-100"
          amount={total.toFixed(2)}
          currencyCode={currencyCode}
        />
      </div>

      <div
        id="order-summary"
        className={`${isSummaryHidden ? "hidden lg:block" : "block"}`}
      >
        {lines.length === 0 ? (
          <p className="py-4 text-sm text-neutral-500 dark:text-neutral-400">
            Your cart is empty.{" "}
            <Link href="/" className="underline">
              Continue shopping
            </Link>
          </p>
        ) : (
          <ul>
            {lines.map((item) => (
              <CartLineItem key={item.id} item={item} />
            ))}
          </ul>
        )}

        {lines.length > 0 ? (
          <div className="pt-4">
            <PromoForm promoCode={cart?.promoCode} />
          </div>
        ) : null}
        <div className="text-sm text-neutral-900 dark:text-neutral-100">
          <div className="flex items-center justify-between py-2 pt-8">
            <p className="text-neutral-500 dark:text-neutral-400">Subtotal</p>
            <Price
              className="font-medium"
              amount={subtotal.toFixed(2)}
              currencyCode={currencyCode}
            />
          </div>
          {discount > 0 ? (
            <div className="flex items-center justify-between py-2">
              <p className="text-neutral-500 dark:text-neutral-400">
                Discount{cart?.promoCode ? ` (${cart.promoCode})` : ""}
              </p>
              <Price
                className="font-medium text-green-600"
                amount={`-${discount.toFixed(2)}`}
                currencyCode={currencyCode}
              />
            </div>
          ) : null}
          <div className="flex items-center justify-between py-2">
            <p className="text-neutral-500 dark:text-neutral-400">Shipping</p>
            <Price
              className="font-medium"
              amount={effectiveShippingCost.toFixed(2)}
              currencyCode={currencyCode}
            />
          </div>
          <div className="flex items-center justify-between py-2">
            <p className="text-neutral-500 dark:text-neutral-400">Taxes</p>
            <Price
              className="font-medium"
              amount={tax.toFixed(2)}
              currencyCode={currencyCode}
            />
          </div>
          <div className="flex items-center justify-between py-2 text-lg font-semibold">
            <p>Total</p>
            <Price amount={total.toFixed(2)} currencyCode={currencyCode} />
          </div>

          <hr className="my-4 mb-6 border-l border-neutral-200 lg:hidden dark:border-neutral-800" />
        </div>
      </div>
    </>
  );
}
