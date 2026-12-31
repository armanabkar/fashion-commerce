"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { GridTileImage } from "@/components/grid/tile";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import type { Product } from "@/lib/types";
import { productBadge, productCompareAtAmount } from "@/lib/utils";

const STORAGE_KEY = "recently-viewed";
const CHANGED_EVENT = "recently-viewed-changed";
const MAX_RECENT = 10;
const EMPTY: string[] = [];

const parseHandles = (raw: string | null): string[] => {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : EMPTY;
  } catch {
    return EMPTY;
  }
};

// Stable snapshot cache for useSyncExternalStore (new arrays each call
// would loop forever).
let cachedRaw: string | null | undefined;
let cachedHandles: string[] = EMPTY;

const getSnapshot = (): string[] => {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedHandles = parseHandles(raw);
  }
  return cachedHandles;
};

const subscribe = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CHANGED_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CHANGED_EVENT, onStoreChange);
  };
};

/**
 * Recently-viewed rail. On a product page (`recordHandle`) it stores the
 * handle in localStorage; wherever it renders, it shows previously
 * viewed products (excluding the one being recorded) in view order.
 * Renders nothing when there is no history.
 */
export default function RecentlyViewed({
  products,
  recordHandle,
  title = "Recently Viewed",
}: {
  products: Product[];
  recordHandle?: string;
  title?: string;
}) {
  const stored = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  useEffect(() => {
    if (!recordHandle) return;
    try {
      const current = getSnapshot();
      const next = [
        recordHandle,
        ...current.filter((handle) => handle !== recordHandle),
      ].slice(0, MAX_RECENT);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(CHANGED_EVENT));
    } catch {
      // Storage unavailable (private mode): rail shows nothing further.
    }
  }, [recordHandle]);

  const byHandle = new Map(
    products.map((product) => [product.handle, product])
  );
  const viewed = stored
    .filter((handle) => handle !== recordHandle)
    .map((handle) => byHandle.get(handle))
    .filter((product): product is Product => Boolean(product))
    .slice(0, MAX_RECENT);

  if (!viewed.length) return null;

  return (
    <section aria-label={title} className="py-8">
      <h2 className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <ul className="flex w-full gap-4 overflow-x-auto pt-1">
        {viewed.map((item) => (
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
    </section>
  );
}
