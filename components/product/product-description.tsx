import { AddToCart } from "@/components/cart/add-to-cart";
import Price from "@/components/price";
import Prose from "@/components/prose";
import { Suspense } from "react";
import { pricePillClasses } from "@/lib/styles";
import { VariantSelector } from "./variant-selector";
import { ProductPrice } from "./product-price";
import { Product } from "@/lib/types";
import { productCompareAtAmount } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist/wishlist-button";

export function ProductDescription({ product }: { product: Product }) {
  const {
    title,
    price,
    currencyCode,
    descriptionHtml,
    options,
    variants,
    availableForSale,
    details,
  } = product;

  const detailSections = [
    { title: "Details & fabric", body: details?.fabric },
    { title: "Fit", body: details?.fit },
    { title: "Care instructions", body: details?.care },
    {
      title: "Shipping & returns",
      body:
        details?.shippingReturns ??
        "Free returns within 30 days. Economy shipping takes 5 to 8 business days; standard takes 3 to 4.",
    },
  ].filter((section) => section.body);

  return (
    <>
      <div className="mb-6 flex flex-col border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <Suspense
          fallback={
            <div className={`mr-auto w-auto ${pricePillClasses}`}>
              <Price
                amount={price}
                currencyCode={currencyCode}
                compareAtAmount={productCompareAtAmount(product)}
              />
            </div>
          }
        >
          <ProductPrice product={product} />
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <VariantSelector
          options={options}
          variants={variants}
          sizeGuide={product.sizeGuide}
        />
      </Suspense>

      {descriptionHtml ? (
        <Prose className="mb-6" html={descriptionHtml} />
      ) : null}

      {detailSections.length ? (
        <div className="mb-6 divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {detailSections.map((section) => (
            <details key={section.title} className="px-4">
              <summary className="cursor-pointer list-none py-3 text-sm font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                {section.title}
              </summary>
              <p className="pb-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {section.body}
              </p>
            </details>
          ))}
        </div>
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
      <WishlistButton
        handle={product.handle}
        title={product.title}
        variant="full"
      />
    </>
  );
}
