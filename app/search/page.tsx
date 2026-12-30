import type { Metadata } from "next";
import { Suspense } from "react";
import Grid from "@/components/grid";
import ProductGridItems from "@/components/layout/product-grid-items";
import { defaultSort, sorting } from "@/lib/constants";
import { fetchProducts } from "@/lib/testData";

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

  const products = await fetchProducts({
    query: searchValue,
    sortKey,
    reverse,
  });
  const resultsText = products.length === 1 ? "result" : "results";

  return (
    <>
      <h1 className="sr-only">Search results</h1>
      {searchValue ? (
        <p className="mb-4 text-sm text-neutral-500 dark:text-neutral-400">
          {products.length === 0
            ? "There are no products that match "
            : `Showing ${products.length} ${resultsText} for `}
          <span className="font-semibold text-neutral-900 dark:text-neutral-100">
            &quot;{searchValue}&quot;
          </span>
        </p>
      ) : null}
      {products.length > 0 ? (
        <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <ProductGridItems products={products} />
        </Grid>
      ) : null}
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
