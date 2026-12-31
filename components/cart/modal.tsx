"use client";
import { Dialog, Transition } from "@headlessui/react";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import Price from "@/components/price";
import { DEFAULT_OPTION, LOW_STOCK_THRESHOLD } from "@/lib/constants";
import { freeShippingProgress } from "@/lib/utils";
import type { Cart, MerchandiseSearchParams } from "@/lib/types";
import { createUrl } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import CloseCart from "./close-cart";
import PromoForm from "./promo-form";
import { DeleteItemButton } from "./delete-item-button";
import { EditItemQuantityButton } from "./edit-item-quantity-button";
import OpenCart from "./open-cart";

export default function CartModal({ cart }: { cart: Cart | undefined }) {
  const [isOpen, setIsOpen] = useState(false);
  const quantityRef = useRef(cart?.totalQuantity);
  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  // Opens the drawer when total quantity increases (an item was added),
  // but not when items are removed or edited. `quantityRef` keeps the
  // previous value across renders without re-running the effect on open.
  useEffect(() => {
    // Open the cart when an item is added (quantity increased), but not
    // when items are removed/edited in the cart or on the checkout page.
    const previousQuantity = quantityRef.current ?? 0;
    const nextQuantity = cart?.totalQuantity ?? 0;

    if (nextQuantity > previousQuantity && !isOpen) {
      setIsOpen(true);
    }

    quantityRef.current = cart?.totalQuantity;
  }, [isOpen, cart?.totalQuantity]);

  return (
    <>
      <button aria-label="Open cart" onClick={openCart}>
        <OpenCart quantity={cart?.totalQuantity} />
      </button>
      <Transition show={isOpen}>
        <Dialog onClose={closeCart} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="opacity-0 backdrop-blur-none"
            enterTo="opacity-100 backdrop-blur-[.5px]"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="opacity-100 backdrop-blur-[.5px]"
            leaveTo="opacity-0 backdrop-blur-none"
          >
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <Dialog.Panel className="fixed bottom-0 right-0 top-0 flex h-full w-full flex-col border-l border-neutral-200 bg-white/80 p-6 text-neutral-900 backdrop-blur-xl md:w-[390px] dark:border-neutral-800 dark:bg-neutral-950/80 dark:text-neutral-100">
              <div className="flex items-center justify-between">
                <Dialog.Title
                  as="p"
                  className="text-lg font-semibold tracking-tight"
                >
                  My Cart
                </Dialog.Title>

                <button aria-label="Close cart" onClick={closeCart}>
                  <CloseCart />
                </button>
              </div>

              {!cart || cart.lines.length === 0 ? (
                <div className="mt-20 flex w-full flex-col items-center justify-center overflow-hidden">
                  <ShoppingCartIcon className="h-16" />
                  <p className="mt-6 text-center text-lg font-medium text-neutral-500 dark:text-neutral-400">
                    Your cart is empty.
                  </p>
                </div>
              ) : (
                <div className="flex h-full flex-col justify-between overflow-hidden p-1">
                  <ul className="flex-grow overflow-auto py-4">
                    {cart.lines.map((item) => {
                      const merchandiseSearchParams =
                        {} as MerchandiseSearchParams;

                      item.merchandise.selectedOptions.forEach(
                        ({ name, value }) => {
                          if (value !== DEFAULT_OPTION) {
                            merchandiseSearchParams[name.toLowerCase()] = value;
                          }
                        }
                      );

                      const merchandiseUrl = createUrl(
                        `/product/${item.merchandise.product.handle}`,
                        new URLSearchParams(merchandiseSearchParams)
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
                              href={merchandiseUrl}
                              onClick={closeCart}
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

                              <div className="flex flex-1 flex-col text-sm">
                                <span className="font-medium leading-tight">
                                  {item.merchandise.product.title}
                                </span>
                                {item.merchandise.title !== DEFAULT_OPTION ? (
                                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                    {item.merchandise.title}
                                  </p>
                                ) : null}
                                {(() => {
                                  const qty =
                                    item.merchandise.product.variants?.find(
                                      (variant) =>
                                        variant.id === item.merchandise.id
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
                                currencyCode={
                                  item.cost.totalAmount.currencyCode
                                }
                              />
                              <div className="ml-auto flex h-9 flex-row items-center rounded-full border border-neutral-200 dark:border-neutral-800">
                                <EditItemQuantityButton
                                  item={item}
                                  type="minus"
                                />
                                <p className="w-6 text-center">
                                  <span className="w-full text-sm">
                                    {item.quantity}
                                  </span>
                                </p>
                                <EditItemQuantityButton
                                  item={item}
                                  type="plus"
                                />
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="py-4 text-sm text-neutral-500 dark:text-neutral-400">
                    {(() => {
                      const progress = freeShippingProgress(
                        cart.cost.subtotalAmount.amount,
                        cart.cost.discountAmount.amount
                      );
                      return (
                        <div className="mb-4">
                          <p className="mb-1.5">
                            {progress.qualified
                              ? "You’ve unlocked free shipping!"
                              : `$${progress.remaining.toFixed(2)} away from free shipping`}
                          </p>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
                            role="progressbar"
                            aria-valuenow={Math.round(progress.percent)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Progress to free shipping"
                          >
                            <div
                              className="h-full rounded-full bg-green-600 transition-all"
                              style={{ width: `${progress.percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                    <PromoForm promoCode={cart.promoCode} />
                    {Number.parseFloat(cart.cost.discountAmount.amount) > 0 ? (
                      <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 dark:border-neutral-800">
                        <p>
                          Discount{cart.promoCode ? ` (${cart.promoCode})` : ""}
                        </p>
                        <Price
                          className="text-right text-sm font-semibold text-green-600"
                          amount={`-${cart.cost.discountAmount.amount}`}
                          currencyCode={cart.cost.discountAmount.currencyCode}
                        />
                      </div>
                    ) : null}
                    <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 dark:border-neutral-800">
                      <p>Taxes</p>
                      <Price
                        className="text-right text-sm font-semibold text-neutral-900 dark:text-neutral-100"
                        amount={cart.cost.totalTaxAmount.amount}
                        currencyCode={cart.cost.totalTaxAmount.currencyCode}
                      />
                    </div>
                    <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 pt-1 dark:border-neutral-800">
                      <p>Shipping</p>
                      <p className="text-right">Calculated at checkout</p>
                    </div>
                    <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-1 pt-1 dark:border-neutral-800">
                      <p>Total</p>
                      <Price
                        className="text-right text-sm font-semibold text-neutral-900 dark:text-neutral-100"
                        amount={cart.cost.totalAmount.amount}
                        currencyCode={cart.cost.totalAmount.currencyCode}
                      />
                    </div>
                  </div>
                  <Link
                    href={"/checkout"}
                    className="block w-full rounded-full bg-blue-600 px-6 py-3 text-center text-sm font-medium text-white transition-opacity hover:opacity-90"
                    onClick={closeCart}
                  >
                    Proceed to Checkout
                  </Link>
                </div>
              )}
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
}
