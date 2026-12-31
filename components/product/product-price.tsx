"use client";

import { useSearchParams } from "next/navigation";
import { pricePillClasses } from "@/lib/styles";
import Price from "@/components/price";
import { isLowStock } from "@/lib/stock";
import type { Product } from "@/lib/types";
import {
  discountPercent,
  matchVariant,
  productCompareAtAmount,
} from "@/lib/utils";

/**
 * Variant-aware price pill. The variant selector writes the selection
 * into URL params, so the displayed amount (and any sale compare-at)
 * follows the currently selected variant; falls back to product-level
 * pricing before a variant is chosen.
 */
export function ProductPrice({ product }: { product: Product }) {
  const searchParams = useSearchParams();
  const selected = matchVariant(product.variants, searchParams);

  const amount = selected?.price.amount ?? product.price;
  const currencyCode = selected?.price.currencyCode ?? product.currencyCode;
  const compareAtAmount =
    selected?.compareAtPrice?.amount ?? productCompareAtAmount(product);
  const percentOff = discountPercent(amount, compareAtAmount);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <div className={`mr-auto w-auto ${pricePillClasses}`}>
          <Price
            amount={amount}
            currencyCode={currencyCode}
            compareAtAmount={compareAtAmount}
          />
        </div>
        {percentOff ? (
          <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white">
            Save {percentOff}%
          </span>
        ) : null}
      </div>
      {selected && isLowStock(selected) ? (
        <p className="mt-2 text-sm font-medium text-red-600">
          Only {selected.quantityAvailable} left in stock — order soon.
        </p>
      ) : null}
    </>
  );
}
