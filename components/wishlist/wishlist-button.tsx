"use client";

import { HeartIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { useState, useSyncExternalStore } from "react";
import { outlineButtonClasses } from "@/lib/styles";
import { toggleWishlist } from "./actions";
import { parseStoredWishlist, WISHLIST_COOKIE } from "@/lib/wishlist";

const CHANGED_EVENT = "wishlist-changed";

// Every tile renders a heart; share ONE set of window listeners and one
// cached cookie parse across all of them instead of per-instance work.
const listeners = new Set<() => void>();
let attached = false;

const subscribe = (onStoreChange: () => void) => {
  listeners.add(onStoreChange);
  if (!attached) {
    attached = true;
    const notify = () => listeners.forEach((listener) => listener());
    window.addEventListener("storage", notify);
    window.addEventListener(CHANGED_EVENT, notify);
    window.addEventListener("focus", notify);
  }
  return () => {
    listeners.delete(onStoreChange);
  };
};

let cachedCookieValue: string | undefined;
let cachedHandles: string[] = [];

const readCookieSaved = (handle: string): boolean => {
  const match = document.cookie
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${WISHLIST_COOKIE}=`));
  const encoded = match ? match.slice(WISHLIST_COOKIE.length + 1) : undefined;
  if (encoded !== cachedCookieValue) {
    cachedCookieValue = encoded;
    try {
      cachedHandles = parseStoredWishlist(
        encoded ? decodeURIComponent(encoded) : undefined
      ).handles;
    } catch {
      cachedHandles = [];
    }
  }
  return cachedHandles.includes(handle);
};

/**
 * Heart toggle for a product. Initial state comes from the (client-
 * readable) wishlist cookie via useSyncExternalStore, then toggles
 * optimistically via the Server Action; a window event keeps other
 * hearts on the page in sync. `variant="icon"` overlays a tile;
 * `"full"` is a labelled button for product/wishlist pages.
 */
export function WishlistButton({
  handle,
  title,
  variant = "icon",
}: {
  handle: string;
  title: string;
  variant?: "icon" | "full";
}) {
  const cookieSaved = useSyncExternalStore(
    subscribe,
    () => readCookieSaved(handle),
    () => false
  );
  const [override, setOverride] = useState<boolean | null>(null);
  const saved = override ?? cookieSaved;

  const onToggle = () => {
    const next = !saved;
    setOverride(next);
    void toggleWishlist(handle).then((actual) => {
      setOverride(actual);
      window.dispatchEvent(new Event(CHANGED_EVENT));
    });
  };

  const label = saved
    ? `Remove ${title} from wishlist`
    : `Save ${title} to wishlist`;
  const Icon = saved ? HeartSolidIcon : HeartIcon;

  if (variant === "full") {
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={saved}
        onClick={onToggle}
        className={`mt-3 ${outlineButtonClasses}`}
      >
        <Icon
          className={`h-5 w-5 ${saved ? "text-red-500" : ""}`}
          aria-hidden="true"
        />
        {saved ? "Saved to wishlist" : "Add to wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      onClick={(event) => {
        // Tiles wrap the image in a Link; the heart must toggle, not navigate.
        event.preventDefault();
        event.stopPropagation();
        onToggle();
      }}
      className="absolute right-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 shadow-sm backdrop-blur transition-transform hover:scale-110 dark:bg-neutral-900/80"
    >
      <Icon
        className={`h-5 w-5 ${saved ? "text-red-500" : "text-neutral-700 dark:text-neutral-200"}`}
        aria-hidden="true"
      />
    </button>
  );
}
