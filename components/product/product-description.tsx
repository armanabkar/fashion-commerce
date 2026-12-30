import { AddToCart } from "@/components/cart/add-to-cart";
import Price from "@/components/price";
import Prose from "@/components/prose";
import { Suspense } from "react";
import { VariantSelector } from "./variant-selector";
import { Product } from "@/lib/types";

export function ProductDescription({ product }: { product: Product }) {
  const {
    title,
    price,
    currencyCode,
    descriptionHtml,
    options,
    variants,
    availableForSale,
  } = product;

  return (
    <>
      <div className="mb-6 flex flex-col border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <div className="mr-auto w-auto rounded-full bg-blue-600 px-3 py-2 text-sm font-medium text-white">
          <Price amount={price} currencyCode={currencyCode} />
        </div>
      </div>
      <Suspense fallback={null}>
        <VariantSelector options={options} variants={variants} />
      </Suspense>

      {descriptionHtml ? (
        <Prose className="mb-6" html={descriptionHtml} />
      ) : null}

      <Suspense
        fallback={
          <button
            type="button"
            disabled
            aria-disabled
            className="relative flex w-full cursor-not-allowed items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white opacity-60"
          >
            Add To Cart
          </button>
        }
      >
        <AddToCart
          variants={variants}
          availableForSale={availableForSale}
          productHandle={product.handle}
        />
      </Suspense>
    </>
  );
}
