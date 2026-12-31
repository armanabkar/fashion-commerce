import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Grid from "@/components/grid";
import ProductGridItems from "@/components/product/product-grid-items";
import { PRODUCTS_PAGE_SIZE, defaultSort, sorting } from "@/lib/constants";
import { parseProductFilters } from "@/lib/facets";
import Pagination from "@/components/layout/search/pagination";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import {
  getCollectionKeywords,
  getCollectionSlugs,
  getCollectionTitle,
} from "@/lib/collections";
import { fetchProductsPage } from "@/lib/data";

/** Pre-render a static shell for each known collection (see lib/collections.ts). */
export function generateStaticParams() {
  return getCollectionSlugs().map((collection) => ({
    collection,
  }));
}

export async function generateMetadata(props: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const title = getCollectionTitle(params.collection);

  if (!title) return notFound();

  return {
    title,
    description: `${title} products`,
  };
}

function CollectionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="aspect-square animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800"
        />
      ))}
    </div>
  );
}

async function CollectionContent({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { collection } = await params;
  const keywords = getCollectionKeywords(collection);
  const title = getCollectionTitle(collection) ?? collection;

  if (!keywords) return notFound();

  const query = (await searchParams) ?? {};
  const sort = typeof query.sort === "string" ? query.sort : undefined;
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;

  // Collection membership is decided by the data layer: keyword matching
  // for the demo catalog, `?collection=` for a real backend.
  const filters = parseProductFilters(query);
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
    collection,
    sortKey,
    reverse,
    ...facetOptions,
    limit: PRODUCTS_PAGE_SIZE,
    offset: (page - 1) * PRODUCTS_PAGE_SIZE,
  });
  const lastPage = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));
  if (page > lastPage) {
    page = lastPage;
    ({ products, total } = await fetchProductsPage({
      collection,
      sortKey,
      reverse,
      ...facetOptions,
      limit: PRODUCTS_PAGE_SIZE,
      offset: (page - 1) * PRODUCTS_PAGE_SIZE,
    }));
  }
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));

  return (
    <section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/search" },
          { label: title },
        ]}
      />
      <h1 className="sr-only">{title}</h1>
      {products.length === 0 ? (
        <p className="py-3 text-sm text-neutral-500 dark:text-neutral-400">
          No products found in this collection
        </p>
      ) : (
        <>
          <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <ProductGridItems products={products} />
          </Grid>
          <Pagination page={page} totalPages={totalPages} />
        </>
      )}
    </section>
  );
}

export default function CategoryPage(props: {
  params: Promise<{ collection: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<CollectionSkeleton />}>
      <CollectionContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
