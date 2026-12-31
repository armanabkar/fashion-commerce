import type { Metadata } from "next";
import { Suspense } from "react";
import Grid from "@/components/grid";
import ProductGridItems from "@/components/product/product-grid-items";
import { PRODUCTS_PAGE_SIZE, defaultSort, sorting } from "@/lib/constants";
import { fetchProductsPage } from "@/lib/data";
import { parseProductFilters } from "@/lib/facets";
import Pagination from "@/components/layout/search/pagination";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import Link from "next/link";

const POPULAR_SEARCHES = ["hoodie", "mug", "baby cap", "t-shirt", "bag"];

export const metadata: Metadata = {
  title: "Search",
  description: "Search for products in the store.",
  robots: {
    index: false,
    follow: true,
  },
};

function SearchSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <div className="h-6 w-1/2 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="aspect-square animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800"
          />
        ))}
      </div>
    </div>
  );
}

async function SearchResults({
  searchParams: searchParamsPromise,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = (await searchParamsPromise) ?? {};
  const sort =
    typeof searchParams.sort === "string" ? searchParams.sort : undefined;
  const searchValue =
    typeof searchParams.q === "string" ? searchParams.q : undefined;
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;

  const filters = parseProductFilters(searchParams);
  const facetOptions = {
    sizes: filters.sizes,
    colors: filters.colors,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStockOnly: filters.inStockOnly,
    onSaleOnly: filters.onSaleOnly,
  };
  let page = filters.page;
  let { products, total } = await fetchProductsPage({
    query: searchValue,
    sortKey,
    reverse,
    ...facetOptions,
    limit: PRODUCTS_PAGE_SIZE,
    offset: (page - 1) * PRODUCTS_PAGE_SIZE,
  });
  // Out-of-range page (e.g. filters narrowed the result set): fall back
  // to the last available page instead of an empty grid.
  const lastPage = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));
  if (page > lastPage) {
    page = lastPage;
    ({ products, total } = await fetchProductsPage({
      query: searchValue,
      sortKey,
      reverse,
      ...facetOptions,
      limit: PRODUCTS_PAGE_SIZE,
      offset: (page - 1) * PRODUCTS_PAGE_SIZE,
    }));
  }
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));
  const resultsText = total === 1 ? "result" : "results";
  const rangeStart = total === 0 ? 0 : (page - 1) * PRODUCTS_PAGE_SIZE + 1;
  const rangeEnd = (page - 1) * PRODUCTS_PAGE_SIZE + products.length;

  const popular =
    total === 0
      ? await fetchProductsPage({ sortKey: "BEST_SELLING", limit: 3 }).then(
          (result) => result.products
        )
      : [];

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: searchValue ? "Search" : "All products" },
        ]}
      />
      <h1 className="sr-only">Search results</h1>
      {searchValue ? (
        <p className="mb-4 text-sm text-neutral-500 dark:text-neutral-400">
          {total === 0
            ? "There are no products that match "
            : `Showing ${rangeStart}–${rangeEnd} of ${total} ${resultsText} for `}
          <span className="font-semibold text-neutral-900 dark:text-neutral-100">
            &quot;{searchValue}&quot;
          </span>
        </p>
      ) : (
        <p className="mb-4 text-sm text-neutral-500 dark:text-neutral-400">
          {total} {resultsText}
        </p>
      )}
      {products.length > 0 ? (
        <>
          <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <ProductGridItems products={products} />
          </Grid>
          <Pagination page={page} totalPages={totalPages} />
        </>
      ) : (
        <>
          <p className="py-3 text-sm text-neutral-500 dark:text-neutral-400">
            No products match these filters. Try clearing a filter or two — or
            start from a popular search:
          </p>
          <ul className="mb-8 flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <li key={term}>
                <Link
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="inline-block rounded-full border border-neutral-300 px-3 py-1 text-sm hover:border-neutral-900 dark:border-neutral-700 dark:hover:border-white"
                >
                  {term}
                </Link>
              </li>
            ))}
          </ul>
          {popular.length ? (
            <>
              <h2 className="mb-4 text-lg font-semibold">Popular right now</h2>
              <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                <ProductGridItems products={popular} />
              </Grid>
            </>
          ) : null}
        </>
      )}
    </>
  );
}

export default function SearchPage(props: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchResults searchParams={props.searchParams} />
    </Suspense>
  );
}
