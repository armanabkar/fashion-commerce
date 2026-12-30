"use client";

import { useState } from "react";
import CheckoutForm, {
  SHIPPING_COSTS,
  ShippingOption,
} from "./checkout-form";
import CheckoutItems from "./checkout-items";
import type { Cart } from "@/lib/types";

/**
 * Client wrapper that owns the shipping-method state so the order
 * summary total (items component) always reflects the selected
 * shipping method (form component).
 */
export default function CheckoutClient({ cart }: { cart: Cart | undefined }) {
  const [shippingOption, setShippingOption] =
    useState<ShippingOption>("economy");

  return (
    <div className="grid grid-cols-1 gap-8 text-sm lg:grid-cols-6">
      <div className="lg:order-1 order-2 lg:col-span-4">
        <CheckoutForm
          shippingOption={shippingOption}
          onShippingChange={setShippingOption}
          canSubmit={(cart?.lines.length ?? 0) > 0}
        />
      </div>
      <div className="order-1 text-neutral-900 lg:order-2 lg:col-span-2 dark:text-neutral-100">
        <CheckoutItems
          cart={cart}
          shippingCost={SHIPPING_COSTS[shippingOption]}
        />
      </div>
    </div>
  );
}
