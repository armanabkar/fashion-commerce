/**
 * Wishlist storage helpers (pure, framework-free like lib/cart.ts).
 *
 * The wishlist persists as a readable (non-httpOnly) cookie holding
 * product handles only — it contains nothing sensitive, and client
 * components need to read it to render heart states without a server
 * round-trip. Prices/stock are always re-resolved from the catalog
 * when the wishlist page renders.
 */

export const WISHLIST_COOKIE = "wishlist";
export const MAX_WISHLIST_ITEMS = 50;

export type StoredWishlist = {
  handles: string[];
};

const isHandle = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= 200;

/** Parses the cookie value into a de-duplicated, capped handle list. */
export const parseStoredWishlist = (
  raw: string | undefined | null
): StoredWishlist => {
  if (!raw) return { handles: [] };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { handles: [] };
    const rawHandles = (parsed as Partial<StoredWishlist>).handles;
    if (!Array.isArray(rawHandles)) return { handles: [] };

    const seen = new Set<string>();
    const handles: string[] = [];
    for (const value of rawHandles) {
      if (!isHandle(value) || seen.has(value)) continue;
      seen.add(value);
      handles.push(value);
      if (handles.length >= MAX_WISHLIST_ITEMS) break;
    }
    return { handles };
  } catch {
    return { handles: [] };
  }
};

export const serializeStoredWishlist = (wishlist: StoredWishlist): string =>
  JSON.stringify(wishlist);

export const isWishlisted = (handles: string[], handle: string): boolean =>
  handles.includes(handle);

/** Toggles a handle; returns the new list (unchanged at the cap when adding). */
export const toggleWishlistHandle = (
  handles: string[],
  handle: string
): string[] => {
  if (!isHandle(handle)) return handles;
  if (handles.includes(handle)) {
    return handles.filter((entry) => entry !== handle);
  }
  if (handles.length >= MAX_WISHLIST_ITEMS) return handles;
  return [...handles, handle];
};
