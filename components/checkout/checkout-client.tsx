"use client";

import { useState } from "react";
import CheckoutForm, {
  DEFAULT_SHIPPING_OPTIONS,
  SHIPPING_COSTS,
  ShippingOption,
} from "./checkout-form";
import CheckoutItems from "./checkout-items";
import { placeOrder } from "./actions";
import type { Cart } from "@/lib/types";
import type { ShippingOptionInfo } from "@/lib/data/repository";
import { freeShippingProgress } from "@/lib/utils";

/**
 * Client wrapper that owns the shipping-method state so the order
 * summary total (items component) always reflects the selected
 * shipping method (form component).
 *
 * Shipping options and order placement come from the server data layer:
 * options are fetched in `app/checkout/page.tsx` and passed in as props;
 * submitting calls the `placeOrder` Server Action, which resolves the
 * cart from the cookie and hands the order to the configured backend
 * (a no-op recorder for the demo catalog).
 */
export default function CheckoutClient({
  cart,
  shippingOptions,
}: {
  cart: Cart | undefined;
  shippingOptions?: ShippingOptionInfo[];
}) {
  // At/above the free-shipping threshold every method quotes $0 in the
  // form as well as in the summary (CheckoutItems applies the same rule).
  const freeShipping = cart
    ? freeShippingProgress(
        cart.cost.subtotalAmount.amount,
        cart.cost.discountAmount.amount
      ).qualified
    : false;
  const baseOptions =
    shippingOptions && shippingOptions.length
      ? shippingOptions
      : DEFAULT_SHIPPING_OPTIONS;
  const options = baseOptions.map((option) =>
    freeShipping ? { ...option, cost: 0 } : option
  );
  const [shippingOption, setShippingOption] = useState<ShippingOption>(
    options?.[0]?.id ?? "economy"
  );

  const selectedCost =
    options?.find((option) => option.id === shippingOption)?.cost ??
    (freeShipping
      ? 0
      : (SHIPPING_COSTS[shippingOption as keyof typeof SHIPPING_COSTS] ??
        SHIPPING_COSTS.economy));

  return (
    <div className="grid grid-cols-1 gap-8 text-sm lg:grid-cols-6">
      <div className="lg:order-1 order-2 lg:col-span-4">
        <CheckoutForm
          shippingOption={shippingOption}
          onShippingChange={setShippingOption}
          canSubmit={(cart?.lines.length ?? 0) > 0}
          shippingOptions={options}
          onPlaceOrder={(input) => placeOrder(input)}
        />
      </div>
      <div className="order-1 text-neutral-900 lg:order-2 lg:col-span-2 dark:text-neutral-100">
        <CheckoutItems cart={cart} shippingCost={selectedCost} />
      </div>
    </div>
  );
}
