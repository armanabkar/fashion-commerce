"use client";

import { useActionState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { addItem } from "@/components/cart/actions";
import LoadingDots from "@/components/loading-dots";
import { ProductVariant } from "@/lib/types";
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
 * and asks the user to pick an option.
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
  const searchParams = useSearchParams();
  const defaultVariantId = variants.length === 1 ? variants[0]?.id : undefined;
  const variant = variants.find(
    (item: ProductVariant) =>
      item.selectedOptions.length > 0 &&
      item.selectedOptions.every(
        (option) =>
          option.value === searchParams?.get(option.name.toLowerCase())
      )
  );
  const selectedVariantId = variant?.id ?? defaultVariantId;
  const actionWithVariant = formAction.bind(null, {
    variantId: selectedVariantId,
    productHandle,
  });

  return (
    <form action={actionWithVariant}>
      <SubmitButton
        availableForSale={availableForSale}
        selectedVariantId={selectedVariantId}
      />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
