import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GridTileImage } from "@/components/grid/tile";
import Footer from "@/components/layout/footer";
import { Gallery } from "@/components/product/gallery";
import { ProductDescription } from "@/components/product/product-description";
import Link from "next/link";
import { Suspense } from "react";
import { getAllProducts, getProductByHandle } from "@/lib/data";
import { HIDDEN_PRODUCT_TAG } from "@/lib/constants";
import type { Product } from "@/lib/types";
import {
  productBadge,
  productCompareAtAmount,
  rankRelatedProducts,
} from "@/lib/utils";
import { COLLECTIONS } from "@/lib/collections";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import RecentlyViewed from "@/components/recently-viewed";

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata(props: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const product = await getProductByHandle(params.handle);

  if (!product) return notFound();

  const indexable = !product.tags.includes(HIDDEN_PRODUCT_TAG);
  const image = product.images[0];

  return {
    title: product.seo.title || product.title,
    description: product.seo.description || product.description,
    robots: {
      index: indexable,
      follow: indexable,
      googleBot: {
        index: indexable,
        follow: indexable,
      },
    },
    openGraph: image
      ? {
          images: [
            {
              url: image.url,
              alt: image.altText,
            },
          ],
        }
      : null,
  };
}

function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-screen-2xl px-4 lg:px-6">
      <div className="flex flex-col gap-8 rounded-lg border border-neutral-200 bg-white p-8 md:p-12 lg:flex-row dark:border-neutral-800 dark:bg-black">
        <div className="aspect-square w-full animate-pulse rounded-lg bg-neutral-100 lg:basis-4/6 dark:bg-neutral-800" />
        <div className="w-full space-y-4 lg:basis-2/6">
          <div className="h-12 w-3/4 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-10 w-28 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-4 w-full animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

/**
 * The page itself stays a static shell. `params` is awaited inside
 * <Suspense> so Partial Prefetching can reuse one App Shell for every
 * product link, and the URL-specific product streams in after navigation.
 */
async function ProductContent({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) return notFound();

  // Price range for schema.org AggregateOffer across all variants.
  const variantPrices = product.variants
    .map((variant) => Number.parseFloat(variant.price.amount))
    .filter((price) => !Number.isNaN(price));
  const lowPrice = variantPrices.length
    ? Math.min(...variantPrices)
    : Number.parseFloat(product.price);
  const highPrice = variantPrices.length
    ? Math.max(...variantPrices)
    : Number.parseFloat(product.price);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.featuredImage,
    offers: {
      "@type": "AggregateOffer",
      availability: product.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      priceCurrency: product.currencyCode,
      highPrice: highPrice.toFixed(2),
      lowPrice: lowPrice.toFixed(2),
      offerCount: product.variants.length || 1,
    },
  };

  return (
    <Suspense fallback={null}>
      {/* Escape "<" so catalog text can never break out of the script tag. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="mx-auto max-w-screen-2xl px-4 lg:px-6">
        <ProductBreadcrumb product={product} />
        <div className="flex flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 lg:flex-row lg:gap-8 dark:border-neutral-800 dark:bg-black">
          <div className="h-full w-full basis-full lg:basis-4/6">
            <Suspense
              fallback={
                <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden" />
              }
            >
              <Gallery
                images={product.images.map((image) => ({
                  src: image.url,
                  altText: image.altText,
                }))}
              />
            </Suspense>
          </div>

          <div className="basis-full lg:basis-2/6">
            <Suspense fallback={null}>
              <ProductDescription product={product} />
            </Suspense>
          </div>
        </div>
        <RelatedProducts product={product} />
        <RecentlyViewedProducts product={product} />
      </div>
      <Footer />
    </Suspense>
  );
}

export default function ProductPage(props: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

function ProductBreadcrumb({ product }: { product: Product }) {
  const collection = Object.entries(COLLECTIONS).find(([, value]) =>
    value.keywords.some((keyword) =>
      `${product.title} ${product.handle}`.toLowerCase().includes(keyword)
    )
  );
  return (
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        collection
          ? { label: collection[1].title, href: `/search/${collection[0]}` }
          : { label: "Shop", href: "/search" },
        { label: product.title },
      ]}
    />
  );
}

async function RecentlyViewedProducts({ product }: { product: Product }) {
  const products = await getAllProducts();
  return <RecentlyViewed products={products} recordHandle={product.handle} />;
}

async function RelatedProducts({ product }: { product: Product }) {
  const relatedProducts = rankRelatedProducts(product, await getAllProducts());

  if (!relatedProducts.length) return null;

  return (
    <div className="py-8">
      <h2 className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
        Related Products
      </h2>
      <ul className="flex w-full gap-4 overflow-x-auto pt-1">
        {relatedProducts.map((item: Product) => (
          <li
            key={item.handle}
            className="relative aspect-square w-full flex-none min-[475px]:w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5"
          >
            <WishlistButton handle={item.handle} title={item.title} />
            <Link
              className="relative h-full w-full"
              href={`/product/${item.handle}`}
            >
              <GridTileImage
                alt={item.title}
                label={{
                  title: item.title,
                  amount: item.price,
                  currencyCode: item.currencyCode,
                  compareAtAmount: productCompareAtAmount(item),
                  badge: productBadge(item),
                }}
                src={item.featuredImage}
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, (min-width: 475px) 50vw, 100vw"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
