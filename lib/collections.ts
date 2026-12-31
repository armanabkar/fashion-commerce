/**
 * Demo storefront collections.
 *
 * NOTE FOR FUTURE AGENTS: this is the single source of truth for collection
 * slugs, display titles and keyword matching. `app/search/[collection]`
 * (page, metadata and Open Graph image) and the collections sidebar all
 * read from here so adding a collection only requires one edit.
 *
 * A product belongs to a collection when its title or handle contains one
 * of the collection's keywords (case-insensitive).
 */
export const COLLECTIONS = {
  "t-shirts": { title: "T-Shirts", keywords: ["t-shirt"] },
  pants: { title: "Pants", keywords: ["pants"] },
  bags: { title: "Bags", keywords: ["bag"] },
  kids: { title: "Kids", keywords: ["baby"] },
  hoodies: { title: "Hoodies", keywords: ["hoodie"] },
  jackets: { title: "Jackets", keywords: ["jacket"] },
} as const satisfies Record<
  string,
  { title: string; keywords: readonly string[] }
>;

export type CollectionSlug = keyof typeof COLLECTIONS;

/** Object.hasOwn guards against prototype keys like "constructor". */
export const isCollectionSlug = (value: string): value is CollectionSlug =>
  Object.hasOwn(COLLECTIONS, value);

export const getCollectionSlugs = (): CollectionSlug[] =>
  Object.keys(COLLECTIONS) as CollectionSlug[];

export const getCollection = (slug: string) =>
  isCollectionSlug(slug) ? COLLECTIONS[slug] : undefined;

export const getCollectionTitle = (slug: string): string | undefined =>
  getCollection(slug)?.title;

export const getCollectionKeywords = (
  slug: string
): readonly string[] | undefined => getCollection(slug)?.keywords;

/** Collection links used by the sidebar and mobile navigation. */
export const collectionLinks = (): Array<{ title: string; path: string }> =>
  getCollectionSlugs().map((slug) => ({
    title: COLLECTIONS[slug].title,
    path: `/search/${slug}`,
  }));
