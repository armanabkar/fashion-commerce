"use client";

import { useActionState, useState } from "react";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { addItem } from "@/components/cart/actions";
import LoadingDots from "@/components/loading-dots";
import { isVariantInStock, stockLimit } from "@/lib/cart";
import { ProductVariant } from "@/lib/types";
import { matchVariant } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom";

const buttonClasses =
  "relative flex w-full items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-opacity";
const disabledClasses = "cursor-not-allowed opacity-60 hover:opacity-60";

function SubmitButton({
  availableForSale,
  selectedVariantId,
}: {
  availableForSale: boolean;
  selectedVariantId: string | undefined;
}) {
  const { pending } = useFormStatus();

  if (!availableForSale) {
    return (
      <button
        type="button"
        disabled
        aria-label="Out of stock"
        className={clsx(buttonClasses, disabledClasses)}
      >
        Out Of Stock
      </button>
    );
  }

  if (!selectedVariantId) {
    return (
      <button
        type="button"
        disabled
        aria-label="Please select an option"
        className={clsx(buttonClasses, disabledClasses)}
      >
        <div className="absolute left-0 ml-4">
          <PlusIcon className="h-5" />
        </div>
        Add To Cart
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label="Add to cart"
      aria-disabled={pending}
      className={clsx(buttonClasses, {
        "hover:opacity-90": true,
        [disabledClasses]: pending,
      })}
    >
      <div className="absolute left-0 ml-4">
        {pending ? (
          <LoadingDots className="mb-3 bg-white" />
        ) : (
          <PlusIcon className="h-5" />
        )}
      </div>
      Add To Cart
    </button>
  );
}

/**
 * Add-to-cart form for a product page.
 *
 * Variant resolution: a variant is selected when every one of its
 * selectedOptions matches a query param of the same (lowercased) name.
 * Products with exactly one variant are auto-selected so the button works
 * without any query params. When no variant matches, the button is disabled
 * and asks the user to pick an option. The quantity stepper is capped at
 * the selected variant's tracked stock (and re-checked server-side).
 */
export function AddToCart({
  variants,
  availableForSale,
  productHandle,
}: {
  variants: ProductVariant[];
  availableForSale: boolean;
  productHandle: string;
}) {
  const [message, formAction] = useActionState(addItem, null);
  const [quantity, setQuantity] = useState(1);
  const searchParams = useSearchParams();
  const selectedVariant = matchVariant(variants, searchParams);
  const selectedVariantId = selectedVariant?.id;
  const maxQuantity = selectedVariant ? stockLimit(selectedVariant) : 1;
  const clampedQuantity = Math.min(
    Math.max(1, quantity),
    Math.max(1, maxQuantity)
  );
  const actionWithVariant = formAction.bind(null, {
    variantId: selectedVariantId,
    productHandle,
    quantity: clampedQuantity,
  });
  const purchasable =
    availableForSale && (!selectedVariant || isVariantInStock(selectedVariant));

  return (
    <form action={actionWithVariant}>
      {selectedVariantId && purchasable ? (
        <div className="mb-3 flex items-center gap-3">
          <span
            id="quantity-label"
            className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
          >
            Quantity
          </span>
          <div className="flex items-center rounded-full border border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={clampedQuantity <= 1}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <MinusIcon className="h-4 w-4" />
            </button>
            <input
              aria-labelledby="quantity-label"
              aria-label="Quantity"
              type="number"
              min={1}
              max={maxQuantity}
              value={clampedQuantity}
              onChange={(event) => {
                const next = Number.parseInt(event.target.value, 10);
                setQuantity(Number.isNaN(next) ? 1 : next);
              }}
              className="w-10 bg-transparent text-center text-sm focus:outline-hidden"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={clampedQuantity >= maxQuantity}
              onClick={() =>
                setQuantity((value) => Math.min(maxQuantity, value + 1))
              }
              className="px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Max {maxQuantity}
          </span>
        </div>
      ) : null}
      <SubmitButton
        availableForSale={purchasable}
        selectedVariantId={selectedVariantId}
      />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
