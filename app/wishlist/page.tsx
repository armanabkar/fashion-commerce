import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import Footer from "@/components/layout/footer";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import Price from "@/components/price";
import { WISHLIST_COOKIE, parseStoredWishlist } from "@/lib/wishlist";
import { getAllProducts } from "@/lib/data";
import type { Product } from "@/lib/types";
import { productCompareAtAmount } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { AddWishlistItemButton } from "@/components/wishlist/add-to-cart-button";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Products you saved for later.",
  robots: { index: false, follow: false },
};

/**
 * NOTE FOR FUTURE AGENTS: the cookie read must stay inside this async
 * child behind <Suspense> (same pattern as app/checkout/page.tsx).
 * Reading cookies() at the page top level fails prerendering under
 * Cache Components ("uncached or runtime data during prerendering").
 */
async function WishlistItems() {
  const cookieStore = await cookies();
  const handles = parseStoredWishlist(
    cookieStore.get(WISHLIST_COOKIE)?.value
  ).handles;
  const all = await getAllProducts();
  const byHandle = new Map(all.map((product) => [product.handle, product]));
  const items = handles
    .map((handle) => byHandle.get(handle))
    .filter((product): product is Product => Boolean(product));

  if (!items.length) {
    return (
      <div className="py-10 text-center">
        <p className="text-neutral-500 dark:text-neutral-400">
          Nothing saved yet. Tap the heart on any product to keep it here.
        </p>
        <Link
          href="/search"
          className="mt-4 inline-block rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
      {items.map((product) => (
        <li
          key={product.handle}
          className="relative flex items-center gap-4 py-4"
        >
          <Link
            href={`/product/${product.handle}`}
            className="relative h-20 w-20 flex-none overflow-hidden rounded-md"
          >
            <Image
              src={product.featuredImage}
              alt={product.title}
              fill
              sizes="80px"
              className="object-cover"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/product/${product.handle}`}
              className="font-medium hover:underline"
            >
              {product.title}
            </Link>
            <div className="mt-1 text-sm">
              <Price
                amount={product.price}
                currencyCode={product.currencyCode}
                compareAtAmount={productCompareAtAmount(product)}
              />
            </div>
            <div className="mt-2">
              <AddWishlistItemButton handle={product.handle} />
            </div>
          </div>
          <WishlistButton handle={product.handle} title={product.title} />
        </li>
      ))}
    </ul>
  );
}

export default function WishlistPage() {
  return (
    <>
      <div className="mx-auto max-w-screen-2xl px-4 py-10 lg:px-6">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
        />
        <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">
          Your Wishlist
        </h1>
        <Suspense
          fallback={
            <p className="py-10 text-center text-neutral-500 dark:text-neutral-400">
              Loading your wishlist…
            </p>
          }
        >
          <WishlistItems />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
