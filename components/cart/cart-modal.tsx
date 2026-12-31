"use client";
import { Dialog, Transition } from "@headlessui/react";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import Price from "@/components/price";
import { primaryButtonClasses } from "@/lib/styles";
import { freeShippingProgress } from "@/lib/utils";
import type { Cart } from "@/lib/types";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import CloseCart from "./close-cart";
import PromoForm from "./promo-form";
import CartLineItem from "./cart-line-item";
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
            <Dialog.Panel className="fixed bottom-0 right-0 top-0 flex h-full w-full flex-col border-l border-neutral-200 bg-white/80 p-6 text-neutral-900 backdrop-blur-sm md:w-[390px] dark:border-neutral-800 dark:bg-neutral-950/80 dark:text-neutral-100">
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
                    {cart.lines.map((item) => (
                      <CartLineItem
                        key={item.id}
                        item={item}
                        onProductClick={closeCart}
                      />
                    ))}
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
                    className={`block w-full text-center ${primaryButtonClasses}`}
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
