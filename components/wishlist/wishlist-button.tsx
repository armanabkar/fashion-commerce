"use client";

import { HeartIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { useState, useSyncExternalStore } from "react";
import { toggleWishlist } from "./actions";
import { parseStoredWishlist, WISHLIST_COOKIE } from "@/lib/wishlist";

const CHANGED_EVENT = "wishlist-changed";

const readCookieSaved = (handle: string): boolean => {
  const match = document.cookie
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${WISHLIST_COOKIE}=`));
  const raw = match
    ? decodeURIComponent(match.slice(WISHLIST_COOKIE.length + 1))
    : undefined;
  return parseStoredWishlist(raw).handles.includes(handle);
};

const subscribe = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CHANGED_EVENT, onStoreChange);
  window.addEventListener("focus", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CHANGED_EVENT, onStoreChange);
    window.removeEventListener("focus", onStoreChange);
  };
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
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium transition-colors hover:border-neutral-900 dark:border-neutral-700 dark:hover:border-white"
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
