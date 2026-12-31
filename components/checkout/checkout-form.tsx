"use client";

import { toast } from "sonner";
import type {
  CreateOrderInput,
  ShippingOptionInfo,
} from "@/lib/data/repository";

export const SHIPPING_COSTS = {
  economy: 4.9,
  standard: 6.9,
} as const;

/** Shipping method id (e.g. "economy"). Ids come from the data layer. */
export type ShippingOption = string;

export const DEFAULT_SHIPPING_OPTIONS: ShippingOptionInfo[] = [
  {
    id: "economy",
    label: "Economy",
    eta: "5 to 8 business days",
    cost: SHIPPING_COSTS.economy,
  },
  {
    id: "standard",
    label: "Standard",
    eta: "3 to 4 business days",
    cost: SHIPPING_COSTS.standard,
  },
];

export type PlaceOrderHandler = (
  input: Omit<CreateOrderInput, "lines">
) => Promise<{ ok: true; demo?: boolean } | { ok: false; message: string }>;

const inputClasses =
  "mt-1 h-10 w-full rounded border border-neutral-200 bg-white px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 dark:border-neutral-800 dark:bg-black dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-blue-500";

export default function CheckoutForm({
  shippingOption,
  onShippingChange,
  canSubmit = true,
  shippingOptions = DEFAULT_SHIPPING_OPTIONS,
  onPlaceOrder,
}: {
  shippingOption: ShippingOption;
  onShippingChange: (value: ShippingOption) => void;
  canSubmit?: boolean;
  /** Options from the data layer; demo/local defaults when omitted. */
  shippingOptions?: ShippingOptionInfo[];
  /**
   * Server round-trip supplied by CheckoutClient. When omitted (tests,
   * previews) submitting keeps the original demo behaviour: a toast only.
   */
  onPlaceOrder?: PlaceOrderHandler;
}) {
  return (
    <form
      className="grid grid-cols-1 gap-4 text-sm md:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        // Pressing Enter in a text field can submit a form even when its
        // disabled Submit button is not clicked, so guard here too.
        if (!canSubmit) return;
        if (!onPlaceOrder) {
          toast.success("Order placed — thank you!", {
            description:
              "This is a demo checkout, so no payment was processed.",
          });
          return;
        }
        const data = new FormData(event.currentTarget);
        const field = (name: string) => String(data.get(name) ?? "").trim();
        void onPlaceOrder({
          customer: {
            email: field("email"),
            phone: field("phone") || undefined,
          },
          shippingAddress: {
            firstName: field("firstName"),
            lastName: field("lastName"),
            address: field("address"),
            city: field("city"),
            state: field("state") || undefined,
            zipCode: field("zipCode"),
            specialInstructions: field("specialInstructions") || undefined,
          },
          shippingOption,
        })
          .then((result) => {
            if (result.ok) {
              toast.success("Order placed — thank you!", {
                description: result.demo
                  ? "This is a demo checkout, so no payment was processed."
                  : "Your order has been placed.",
              });
            } else {
              toast.error(result.message);
            }
          })
          .catch(() => {
            toast.error("Error placing your order. Please try again.");
          });
      }}
    >
      <h2 className="text-lg font-semibold tracking-tight md:col-span-4">
        Contact Information
      </h2>
      <div className="md:col-span-4">
        <label htmlFor="email" className="sr-only">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          id="email"
          autoComplete="email"
          required
          className={inputClasses}
          placeholder="Email Address"
        />
      </div>
      <div className="md:col-span-4">
        <label htmlFor="phone" className="sr-only">
          Mobile Phone Number
        </label>
        <input
          type="tel"
          name="phone"
          id="phone"
          autoComplete="tel"
          className={inputClasses}
          placeholder="Mobile Phone Number"
        />
      </div>

      <h2 className="mt-6 text-lg font-semibold tracking-tight md:col-span-4">
        Shipping Address
      </h2>
      <div className="md:col-span-2">
        <label htmlFor="firstName" className="sr-only">
          First Name
        </label>
        <input
          type="text"
          name="firstName"
          id="firstName"
          autoComplete="given-name"
          required
          className={inputClasses}
          placeholder="First Name"
        />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="lastName" className="sr-only">
          Last Name
        </label>
        <input
          type="text"
          name="lastName"
          id="lastName"
          autoComplete="family-name"
          required
          className={inputClasses}
          placeholder="Last Name"
        />
      </div>

      <div className="md:col-span-3">
        <label htmlFor="address" className="sr-only">
          Address
        </label>
        <input
          type="text"
          name="address"
          id="address"
          autoComplete="street-address"
          required
          className={inputClasses}
          placeholder="Address"
        />
      </div>

      <div className="md:col-span-1">
        <label htmlFor="city" className="sr-only">
          City
        </label>
        <input
          type="text"
          name="city"
          id="city"
          autoComplete="address-level2"
          required
          className={inputClasses}
          placeholder="City"
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="state" className="sr-only">
          State
        </label>
        <input
          name="state"
          id="state"
          autoComplete="address-level1"
          placeholder="State"
          className={inputClasses}
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="zipCode" className="sr-only">
          ZIP Code
        </label>
        <input
          type="text"
          name="zipCode"
          id="zipCode"
          autoComplete="postal-code"
          required
          className={inputClasses}
          placeholder="ZIP Code"
        />
      </div>

      <div className="md:col-span-4">
        <label htmlFor="specialInstructions" className="sr-only">
          Special Instructions (Optional)
        </label>
        <textarea
          id="specialInstructions"
          name="specialInstructions"
          rows={4}
          className="mt-1 w-full rounded border border-neutral-200 bg-white p-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-hidden dark:border-neutral-800 dark:bg-black dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-blue-500"
          placeholder="Special Instructions (Optional)"
        />
      </div>

      <fieldset className="contents">
        <legend className="mt-6 text-lg font-semibold tracking-tight md:col-span-4">
          Shipping Method
        </legend>
        <ul className="rounded border border-neutral-200 bg-white text-sm font-medium text-neutral-900 md:col-span-4 dark:border-neutral-800 dark:bg-black dark:text-neutral-100">
          {shippingOptions.map((method) => {
            const isSelected = shippingOption === method.id;
            return (
              <li
                key={method.id}
                className={`w-full p-4 ${
                  isSelected
                    ? "rounded outline-2 outline-blue-600"
                    : "border-b border-neutral-200 dark:border-neutral-800"
                }`}
              >
                <label
                  htmlFor={`shipping-${method.id}`}
                  className="flex items-start"
                >
                  <input
                    id={`shipping-${method.id}`}
                    type="radio"
                    value={method.id}
                    name="shippingMethod"
                    checked={isSelected}
                    onChange={() => onShippingChange(method.id)}
                    className="mt-1 mr-2 h-4 w-4 border-neutral-300 bg-neutral-100 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-neutral-800 dark:bg-neutral-800"
                  />
                  <span className="w-full text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {method.label} <br />
                    <span className="font-normal text-neutral-500 dark:text-neutral-400">
                      {method.eta}
                    </span>
                  </span>
                  <span className="font-semibold">
                    ${method.cost.toFixed(2)}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="text-right md:col-span-4">
        <p className="mt-8 text-sm font-medium text-neutral-500 dark:text-neutral-400">
          Secure Payment
        </p>
        <div className="inline-flex items-end">
          <button
            type="submit"
            disabled={!canSubmit}
            className="my-4 block w-full rounded-full bg-blue-600 px-6 py-3 text-center text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      </div>
    </form>
  );
}
