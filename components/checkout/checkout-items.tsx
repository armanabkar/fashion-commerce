"use client";

import { useState } from "react";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import Price from "@/components/price";
import { DEFAULT_OPTION } from "@/lib/constants";
import { createUrl } from "@/lib/utils";
import Link from "next/link";
import { DeleteItemButton } from "@/components/cart/delete-item-button";
import { EditItemQuantityButton } from "@/components/cart/edit-item-quantity-button";
import type { Cart, MerchandiseSearchParams } from "@/lib/types";
import PromoForm from "@/components/cart/promo-form";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";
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
            {lines.map((item) => {
              const searchParams: MerchandiseSearchParams = {};

              item.merchandise.selectedOptions.forEach(({ name, value }) => {
                if (value !== DEFAULT_OPTION) {
                  searchParams[name.toLowerCase()] = value;
                }
              });

              const productUrl = createUrl(
                `/product/${item.merchandise.product.handle}`,
                new URLSearchParams(searchParams)
              );

              return (
                <li
                  key={item.id}
                  className="flex w-full flex-col border-b border-neutral-200 dark:border-neutral-800"
                >
                  <div className="relative flex w-full flex-row justify-between px-1 py-4">
                    <div className="absolute z-40 -mt-2 ml-[55px]">
                      <DeleteItemButton item={item} />
                    </div>
                    <Link
                      href={productUrl}
                      className="z-30 flex flex-row space-x-4"
                    >
                      <div className="relative h-16 w-16 cursor-pointer overflow-hidden rounded-md border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800">
                        <Image
                          className="h-full w-full object-cover"
                          width={64}
                          height={64}
                          alt={item.merchandise.product.title}
                          src={item.merchandise.product.featuredImage}
                        />
                      </div>

                      <div className="flex flex-1 flex-col text-sm text-neutral-900 dark:text-neutral-100">
                        <span className="leading-tight font-medium">
                          {item.merchandise.product.title}
                        </span>
                        {item.merchandise.title !== DEFAULT_OPTION && (
                          <p className="text-neutral-500 dark:text-neutral-400">
                            {item.merchandise.title}
                          </p>
                        )}
                        {(() => {
                          const qty = item.merchandise.product.variants?.find(
                            (variant) => variant.id === item.merchandise.id
                          )?.quantityAvailable;
                          return qty !== undefined &&
                            qty > 0 &&
                            qty <= LOW_STOCK_THRESHOLD ? (
                            <p className="text-xs font-medium text-red-600">
                              Only {qty} left in stock
                            </p>
                          ) : null;
                        })()}
                      </div>
                    </Link>
                    <div className="flex h-16 flex-col justify-between">
                      <Price
                        className="flex justify-end space-y-2 text-right text-sm font-medium"
                        amount={item.cost.totalAmount.amount}
                        currencyCode={item.cost.totalAmount.currencyCode}
                      />
                      <div className="ml-auto flex h-9 flex-row items-center rounded-full border border-neutral-200 dark:border-neutral-800">
                        <EditItemQuantityButton item={item} type="minus" />
                        <p
                          className="w-6 text-center"
                          aria-label={`Quantity: ${item.quantity}`}
                        >
                          <span className="w-full text-sm">
                            {item.quantity}
                          </span>
                        </p>
                        <EditItemQuantityButton item={item} type="plus" />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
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
