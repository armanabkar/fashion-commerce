import { describe, it, expect, vi, beforeEach } from "vitest";

const cookieStore = vi.hoisted(() => new Map<string, string>());

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) =>
      cookieStore.has(name)
        ? { name, value: cookieStore.get(name) ?? "" }
        : undefined,
    set: (name: string, value: string) => {
      cookieStore.set(name, value);
    },
  })),
}));

vi.mock("next/cache", () => ({
  updateTag: vi.fn(),
}));

import {
  addItem,
  removeItem,
  updateItemQuantity,
} from "@/components/cart/actions";
import { CART_COOKIE, MAX_CART_QUANTITY } from "@/lib/cart";
import { updateTag } from "next/cache";

const readCookie = () =>
  JSON.parse(cookieStore.get(CART_COOKIE) ?? '{"lines":[]}') as {
    lines: { handle: string; variantId: string; quantity: number }[];
  };

describe("cart server actions", () => {
  beforeEach(() => {
    cookieStore.clear();
  });

  describe("addItem", () => {
    it("rejects missing or malformed payload values", async () => {
      await expect(
        addItem(null, { variantId: undefined, productHandle: undefined })
      ).resolves.toBe(
        "Please select an option before adding this item to your cart."
      );
      await expect(addItem(null, undefined)).resolves.toBe(
        "Please select an option before adding this item to your cart."
      );
      await expect(
        addItem(null, {
          variantId: 5,
          productHandle: "Acme-Baby-Cap",
        } as unknown as { variantId: string; productHandle: string })
      ).resolves.toBe(
        "Please select an option before adding this item to your cart."
      );
      expect(cookieStore.has(CART_COOKIE)).toBe(false);
    });

    it("rejects an unknown variant", async () => {
      await expect(
        addItem(null, { variantId: "nope", productHandle: "Acme-Baby-Cap" })
      ).resolves.toBe("Error adding item to cart");
    });

    it("adds an item, writes the cookie and invalidates the cart tag", async () => {
      await expect(
        addItem(null, { variantId: "1", productHandle: "Acme-Baby-Cap" })
      ).resolves.toBeNull();

      expect(readCookie().lines).toEqual([
        { handle: "Acme-Baby-Cap", variantId: "1", quantity: 1 },
      ]);
      expect(updateTag).toHaveBeenCalledWith("cart");
    });

    it("increments an existing line", async () => {
      await addItem(null, { variantId: "1", productHandle: "Acme-Baby-Cap" });
      await addItem(null, { variantId: "1", productHandle: "Acme-Baby-Cap" });

      expect(readCookie().lines[0]?.quantity).toBe(2);
    });
  });

  describe("removeItem", () => {
    it("rejects malformed line ids", async () => {
      await expect(removeItem(null, "invalid")).resolves.toBe(
        "Error removing item from cart"
      );
      await expect(
        removeItem(null, undefined as unknown as string)
      ).resolves.toBe("Error removing item from cart");
      await expect(removeItem(null, 42 as unknown as string)).resolves.toBe(
        "Error removing item from cart"
      );
    });

    it("removes the matching line", async () => {
      await addItem(null, { variantId: "1", productHandle: "Acme-Baby-Cap" });
      await addItem(null, { variantId: "2", productHandle: "Acme-Baby-Cap" });

      await expect(removeItem(null, "Acme-Baby-Cap:1")).resolves.toBeNull();
      expect(readCookie().lines).toEqual([
        { handle: "Acme-Baby-Cap", variantId: "2", quantity: 1 },
      ]);
    });
  });

  describe("updateItemQuantity", () => {
    beforeEach(async () => {
      cookieStore.clear();
      await addItem(null, { variantId: "1", productHandle: "Acme-Baby-Cap" });
      vi.mocked(updateTag).mockClear();
    });

    it("rejects a malformed line id or payload", async () => {
      await expect(
        updateItemQuantity(null, { lineId: "bad", quantity: 1 })
      ).resolves.toBe("Error updating item quantity");
      await expect(updateItemQuantity(null, undefined)).resolves.toBe(
        "Error updating item quantity"
      );
      await expect(updateItemQuantity(null, null)).resolves.toBe(
        "Error updating item quantity"
      );
    });

    it("rejects invalid quantities", async () => {
      await expect(
        updateItemQuantity(null, { lineId: "Acme-Baby-Cap:1", quantity: -1 })
      ).resolves.toBe("Invalid quantity");
      await expect(
        updateItemQuantity(null, {
          lineId: "Acme-Baby-Cap:1",
          quantity: MAX_CART_QUANTITY + 1,
        })
      ).resolves.toBe("Invalid quantity");
      await expect(
        updateItemQuantity(null, {
          lineId: "Acme-Baby-Cap:1",
          quantity: 1.5,
        })
      ).resolves.toBe("Invalid quantity");
      await expect(
        updateItemQuantity(null, {
          lineId: "Acme-Baby-Cap:1",
          quantity: "1" as unknown as number,
        })
      ).resolves.toBe("Invalid quantity");
    });

    it("updates and removes a line", async () => {
      await updateItemQuantity(null, {
        lineId: "Acme-Baby-Cap:1",
        quantity: 4,
      });
      expect(readCookie().lines).toEqual([
        { handle: "Acme-Baby-Cap", variantId: "1", quantity: 4 },
      ]);

      await updateItemQuantity(null, {
        lineId: "Acme-Baby-Cap:1",
        quantity: 0,
      });
      expect(readCookie().lines).toEqual([]);
    });
  });
});
