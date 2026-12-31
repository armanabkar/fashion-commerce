import { describe, it, expect } from "vitest";
import {
  addLine,
  buildCart,
  findVariant,
  isLowStock,
  normalizePromoCode,
  parseStoredCart,
  serializeStoredCart,
  setLineQuantity,
  stockLimit,
  withPromoCode,
} from "@/lib/cart";

const line = (handle: string, variantId: string, quantity = 1) => ({
  handle,
  variantId,
  quantity,
});

describe("stock limits", () => {
  it("caps buildCart quantities at tracked stock (variant 2 has 3 units)", () => {
    const cart = buildCart([line("Acme-Baby-Cap", "2", 7)]);
    expect(cart?.lines[0]?.quantity).toBe(3);
    expect(cart?.cost.subtotalAmount.amount).toBe("30.00");
  });

  it("drops zero-stock variants entirely", () => {
    // Variant "3" is out of stock (availableForSale false, quantity 0).
    expect(findVariant("Acme-Baby-Cap", "3")).toBeUndefined();
    expect(buildCart([line("Acme-Baby-Cap", "3", 1)])).toBeUndefined();
  });

  it("addLine/setLineQuantity respect an explicit stock cap", () => {
    expect(addLine([], "h", "v", 5, 3)).toEqual([line("h", "v", 3)]);
    expect(addLine([line("h", "v", 3)], "h", "v", 1, 3)).toEqual([
      line("h", "v", 3),
    ]);
    expect(setLineQuantity([line("h", "v", 1)], "h", "v", 4, 3)).toEqual([
      line("h", "v", 1),
    ]);
    expect(setLineQuantity([line("h", "v", 1)], "h", "v", 3, 3)).toEqual([
      line("h", "v", 3),
    ]);
  });

  it("stockLimit/low-stock helpers follow quantities", () => {
    const found = findVariant("Acme-Baby-Cap", "2");
    expect(found).toBeDefined();
    expect(stockLimit(found!.variant)).toBe(3);
    expect(isLowStock(found!.variant)).toBe(true);
    const ample = findVariant("Acme-Baby-Cap", "1");
    expect(stockLimit(ample!.variant)).toBe(10);
    expect(isLowStock(ample!.variant)).toBe(false);
    expect(
      stockLimit({ ...ample!.variant, quantityAvailable: undefined })
    ).toBe(999);
  });
});

describe("tax and promo pricing in buildCart", () => {
  const lines = [line("Acme-Baby-Cap", "1", 1), line("Acme-Baby-Cap", "4", 7)];

  it("applies discount before tax: 80 - 10% = 72 taxable, +20% tax = 86.40", () => {
    const cart = buildCart(lines, undefined, {
      taxRate: 0.2,
      discountPercent: 10,
      promoCode: "welcome10",
    });
    expect(cart?.cost.subtotalAmount.amount).toBe("80.00");
    expect(cart?.cost.discountAmount.amount).toBe("8.00");
    expect(cart?.cost.totalTaxAmount.amount).toBe("14.40");
    expect(cart?.cost.totalAmount.amount).toBe("86.40");
    expect(cart?.promoCode).toBe("WELCOME10");
  });

  it("defaults to no tax and no discount", () => {
    const cart = buildCart(lines);
    expect(cart?.cost.discountAmount.amount).toBe("0.00");
    expect(cart?.cost.totalTaxAmount.amount).toBe("0.00");
    expect(cart?.cost.totalAmount.amount).toBe("80.00");
    expect(cart?.promoCode).toBeUndefined();
  });

  it("clamps out-of-range pricing inputs", () => {
    const cart = buildCart(lines, undefined, {
      taxRate: 5,
      discountPercent: 250,
      promoCode: "X10",
    });
    // 100% discount leaves nothing taxable.
    expect(cart?.cost.totalTaxAmount.amount).toBe("0.00");
    expect(cart?.cost.totalAmount.amount).toBe("0.00");
  });
});

describe("promo code storage", () => {
  it("normalizes codes (trim + upper-case) and rejects junk", () => {
    expect(normalizePromoCode(" welcome10 ")).toBe("WELCOME10");
    expect(normalizePromoCode("ab")).toBeUndefined();
    expect(normalizePromoCode("has space")).toBeUndefined();
    expect(normalizePromoCode(42)).toBeUndefined();
  });

  it("round-trips the promo code through the stored cart", () => {
    const stored = withPromoCode({ lines: [line("h", "v")] }, "welcome10");
    expect(parseStoredCart(serializeStoredCart(stored))).toEqual({
      lines: [line("h", "v")],
      promoCode: "WELCOME10",
    });
    expect(withPromoCode(stored, undefined)).toEqual({
      lines: [line("h", "v")],
    });
  });

  it("drops an invalid stored promo code on parse", () => {
    const raw = JSON.stringify({ lines: [], promoCode: "!!" });
    expect(parseStoredCart(raw)).toEqual({ lines: [] });
  });
});
