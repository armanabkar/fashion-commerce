import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Grid from "@/components/grid";
import ProductGridItems from "@/components/layout/product-grid-items";
import { defaultSort, sorting } from "@/lib/constants";
import { fetchProducts } from "@/lib/testData";

/**
 * Demo-catalog keyword mapping for each storefront collection. A product
 * belongs to a collection when its title or handle contains one of the
 * collection's keywords.
 */
const COLLECTION_KEYWORDS: Record<string, string[]> = {
  "t-shirts": ["t-shirt"],
  pants: ["pants"],
  bags: ["bag"],
  kids: ["baby"],
  hoodies: ["hoodie"],
  jackets: ["jacket"],
};

const prettify = (slug: string) =>
  slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/** Pre-render a static shell for each known collection. */
export function generateStaticParams() {
  return Object.keys(COLLECTION_KEYWORDS).map((collection) => ({
    collection,
  }));
}

export async function generateMetadata(props: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const params = await props.params;

  // Object.hasOwn guards against prototype keys like "constructor".
  if (!Object.hasOwn(COLLECTION_KEYWORDS, params.collection)) return notFound();

  const title = prettify(params.collection);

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
  const keywords = Object.hasOwn(COLLECTION_KEYWORDS, collection)
    ? COLLECTION_KEYWORDS[collection]
    : undefined;

  if (!keywords) return notFound();

  const query = (await searchParams) ?? {};
  const sort = typeof query.sort === "string" ? query.sort : undefined;
  const { sortKey, reverse } =
    sorting.find((item) => item.slug === sort) || defaultSort;

  const sorted = await fetchProducts({ sortKey, reverse });
  const products = sorted.filter((product) =>
    keywords.some((keyword) =>
      `${product.title} ${product.handle}`.toLowerCase().includes(keyword)
    )
  );

  return (
    <section>
      <h1 className="sr-only">{prettify(collection)}</h1>
      {products.length === 0 ? (
        <p className="py-3 text-sm text-neutral-500 dark:text-neutral-400">
          No products found in this collection
        </p>
      ) : (
        <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <ProductGridItems products={products} />
        </Grid>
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
