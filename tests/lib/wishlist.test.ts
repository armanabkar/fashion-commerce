import { describe, it, expect } from "vitest";
import {
  MAX_WISHLIST_ITEMS,
  isWishlisted,
  parseStoredWishlist,
  serializeStoredWishlist,
  toggleWishlistHandle,
} from "@/lib/wishlist";

describe("wishlist storage", () => {
  it("returns an empty list for missing or broken input", () => {
    expect(parseStoredWishlist(undefined)).toEqual({ handles: [] });
    expect(parseStoredWishlist("")).toEqual({ handles: [] });
    expect(parseStoredWishlist("{not json")).toEqual({ handles: [] });
    expect(parseStoredWishlist(JSON.stringify({ handles: "nope" }))).toEqual({
      handles: [],
    });
  });

  it("keeps only valid handles, de-duplicated in order", () => {
    const raw = JSON.stringify({
      handles: ["a", "a", 42, null, "", "b"],
    });
    expect(parseStoredWishlist(raw)).toEqual({ handles: ["a", "b"] });
  });

  it("caps the list at MAX_WISHLIST_ITEMS", () => {
    const raw = JSON.stringify({
      handles: Array.from(
        { length: MAX_WISHLIST_ITEMS + 5 },
        (_, i) => `h-${i}`
      ),
    });
    expect(parseStoredWishlist(raw).handles).toHaveLength(MAX_WISHLIST_ITEMS);
  });

  it("round-trips through serializeStoredWishlist", () => {
    const wishlist = { handles: ["Acme-Hoodie", "Acme-Mug"] };
    expect(parseStoredWishlist(serializeStoredWishlist(wishlist))).toEqual(
      wishlist
    );
  });

  it("toggles handles on and off without mutating the input", () => {
    const start = ["a"];
    expect(toggleWishlistHandle(start, "b")).toEqual(["a", "b"]);
    expect(toggleWishlistHandle(start, "a")).toEqual([]);
    expect(start).toEqual(["a"]);
    expect(isWishlisted(["a", "b"], "b")).toBe(true);
    expect(isWishlisted(["a"], "b")).toBe(false);
  });

  it("ignores invalid handles and refuses to grow past the cap", () => {
    expect(toggleWishlistHandle(["a"], "")).toEqual(["a"]);
    const full = Array.from({ length: MAX_WISHLIST_ITEMS }, (_, i) => `h-${i}`);
    expect(toggleWishlistHandle(full, "overflow")).toEqual(full);
    // Removing from a full list still works.
    expect(toggleWishlistHandle(full, "h-0")).toHaveLength(
      MAX_WISHLIST_ITEMS - 1
    );
  });
});
