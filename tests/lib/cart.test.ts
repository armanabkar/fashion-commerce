import { describe, it, expect } from "vitest";
import {
  CART_COOKIE,
  MAX_CART_LINES,
  MAX_CART_QUANTITY,
  addLine,
  buildCart,
  findVariant,
  lineId,
  parseLineId,
  parseStoredCart,
  removeLine,
  serializeStoredCart,
  setLineQuantity,
  type CartLineCookie,
} from "@/lib/cart";
import { product as detailedProduct } from "@/lib/demo-data";

const line = (
  handle: string,
  variantId: string,
  quantity = 1
): CartLineCookie => ({
  handle,
  variantId,
  quantity,
});

describe("parseStoredCart", () => {
  it("returns an empty cart for empty or missing input", () => {
    expect(parseStoredCart(undefined)).toEqual({ lines: [] });
    expect(parseStoredCart(null)).toEqual({ lines: [] });
    expect(parseStoredCart("")).toEqual({ lines: [] });
  });

  it("returns an empty cart for broken JSON or wrong shape", () => {
    expect(parseStoredCart("{not json")).toEqual({ lines: [] });
    expect(parseStoredCart("42")).toEqual({ lines: [] });
    expect(parseStoredCart(JSON.stringify({ lines: "nope" }))).toEqual({
      lines: [],
    });
  });

  it("keeps valid lines and drops invalid ones", () => {
    const raw = JSON.stringify({
      lines: [
        line("Acme-Baby-Cap", "1", 2),
        { handle: "x", variantId: "y", quantity: 0 },
        { handle: "x", variantId: "y", quantity: -1 },
        { handle: "x", variantId: "y", quantity: 1.5 },
        { handle: "x", variantId: "y", quantity: MAX_CART_QUANTITY + 1 },
        { handle: "x", variantId: 5, quantity: 1 },
        null,
        "string",
        line("Acme-Mug", "default", 3),
      ],
    });

    expect(parseStoredCart(raw)).toEqual({
      lines: [line("Acme-Baby-Cap", "1", 2), line("Acme-Mug", "default", 3)],
    });
  });

  it("round-trips through serializeStoredCart", () => {
    const cart = { lines: [line("Acme-Baby-Cap", "1", 4)] };
    expect(parseStoredCart(serializeStoredCart(cart))).toEqual(cart);
  });

  it("merges duplicate lines and caps the combined quantity", () => {
    const raw = JSON.stringify({
      lines: [
        line("Acme-Baby-Cap", "1", 700),
        line("Acme-Mug", "1", 2),
        line("Acme-Baby-Cap", "1", 700),
      ],
    });

    expect(parseStoredCart(raw)).toEqual({
      lines: [
        line("Acme-Baby-Cap", "1", MAX_CART_QUANTITY),
        line("Acme-Mug", "1", 2),
      ],
    });
  });

  it("caps the number of stored lines", () => {
    const raw = JSON.stringify({
      lines: Array.from({ length: MAX_CART_LINES + 5 }, (_, index) =>
        line(`handle-${index}`, "variant", 1)
      ),
    });

    const parsed = parseStoredCart(raw);
    expect(parsed.lines).toHaveLength(MAX_CART_LINES);
  });

  it("exposes a stable cookie name", () => {
    expect(CART_COOKIE).toBe("cart");
  });
});

describe("lineId / parseLineId", () => {
  it("builds and parses a line id", () => {
    const id = lineId(line("Acme-Mug-2", "variant-7"));
    expect(id).toBe("Acme-Mug-2:variant-7");
    expect(parseLineId(id)).toEqual({
      handle: "Acme-Mug-2",
      variantId: "variant-7",
    });
  });

  it("keeps colons inside the variant id", () => {
    expect(parseLineId("handle:a:b")).toEqual({
      handle: "handle",
      variantId: "a:b",
    });
  });

  it("rejects malformed ids", () => {
    expect(parseLineId("no-separator")).toBeUndefined();
    expect(parseLineId(":variant")).toBeUndefined();
    expect(parseLineId("handle:")).toBeUndefined();
    expect(parseLineId("")).toBeUndefined();
  });
});

describe("addLine", () => {
  it("adds a new line", () => {
    expect(addLine([], "handle", "variant")).toEqual([
      line("handle", "variant", 1),
    ]);
  });

  it("increments an existing line and caps at the max", () => {
    const start = [line("handle", "variant", 2)];
    expect(addLine(start, "handle", "variant")).toEqual([
      line("handle", "variant", 3),
    ]);

    const maxed = [line("handle", "variant", MAX_CART_QUANTITY)];
    expect(addLine(maxed, "handle", "variant")).toEqual(maxed);
  });

  it("does not mutate the input array", () => {
    const start = [line("handle", "variant", 1)];
    const next = addLine(start, "handle", "variant");
    expect(start[0]?.quantity).toBe(1);
    expect(next).not.toBe(start);
  });

  it("returns the same array when the max quantity or max lines is reached", () => {
    const maxedQuantity = [line("handle", "variant", MAX_CART_QUANTITY)];
    expect(addLine(maxedQuantity, "handle", "variant")).toBe(maxedQuantity);

    const maxedLines = Array.from({ length: MAX_CART_LINES }, (_, index) =>
      line(`handle-${index}`, "variant", 1)
    );
    expect(addLine(maxedLines, "new-handle", "variant")).toBe(maxedLines);
  });
});

describe("removeLine", () => {
  it("removes only the matching line", () => {
    const lines = [line("a", "1"), line("a", "2"), line("b", "1")];
    expect(removeLine(lines, "a", "1")).toEqual([
      line("a", "2"),
      line("b", "1"),
    ]);
  });

  it("returns the same contents when nothing matches", () => {
    const lines = [line("a", "1")];
    expect(removeLine(lines, "z", "9")).toEqual(lines);
  });
});

describe("setLineQuantity", () => {
  const lines = [line("a", "1", 2), line("b", "2", 1)];

  it("updates an existing line", () => {
    expect(setLineQuantity(lines, "a", "1", 5)).toEqual([
      line("a", "1", 5),
      line("b", "2", 1),
    ]);
  });

  it("removes the line when quantity is zero", () => {
    expect(setLineQuantity(lines, "a", "1", 0)).toEqual([line("b", "2", 1)]);
  });

  it("ignores invalid quantities", () => {
    expect(setLineQuantity(lines, "a", "1", -1)).toBe(lines);
    expect(setLineQuantity(lines, "a", "1", 1.5)).toBe(lines);
    expect(setLineQuantity(lines, "a", "1", MAX_CART_QUANTITY + 1)).toBe(lines);
  });
});

describe("findVariant", () => {
  it("finds a known product variant", () => {
    const found = findVariant("Acme-Baby-Cap", "1");
    expect(found?.product.handle).toBe("Acme-Baby-Cap");
    expect(found?.variant.id).toBe("1");
  });

  it("returns undefined for unknown products or variants", () => {
    expect(findVariant("nope", "1")).toBeUndefined();
    expect(findVariant("Acme-Baby-Cap", "missing")).toBeUndefined();
  });

  it("finds the synthesized default variant for catalog products", () => {
    const found = findVariant(
      "Acme-Drawstring-TShirt",
      "Acme-Drawstring-TShirt--default"
    );
    expect(found?.variant.price.amount).toBe("20");
  });

  it("rejects out-of-stock variants", () => {
    const variant = detailedProduct.variants[0]!;
    const previous = variant.availableForSale;
    variant.availableForSale = false;

    try {
      expect(findVariant(detailedProduct.handle, variant.id)).toBeUndefined();
      expect(
        buildCart([line(detailedProduct.handle, variant.id, 1)])
      ).toBeUndefined();
    } finally {
      variant.availableForSale = previous;
    }
  });
});

describe("buildCart", () => {
  it("returns undefined when empty or all lines are unknown", () => {
    expect(buildCart([])).toBeUndefined();
    expect(buildCart([line("unknown", "x", 1)])).toBeUndefined();
  });

  it("computes totals and line titles", () => {
    const cart = buildCart([
      line("Acme-Baby-Cap", "1", 2),
      line("Acme-Drawstring-TShirt", "Acme-Drawstring-TShirt--default", 3),
    ]);

    expect(cart).toBeDefined();
    expect(cart?.totalQuantity).toBe(5);
    expect(cart?.lines).toHaveLength(2);
    expect(cart?.cost.subtotalAmount).toEqual({
      amount: "80.00",
      currencyCode: "USD",
    });
    expect(cart?.cost.totalAmount.amount).toBe("80.00");
    expect(cart?.cost.totalTaxAmount.amount).toBe("0.00");
    expect(cart?.lines[0]?.id).toBe("Acme-Baby-Cap:1");
    expect(cart?.lines[0]?.cost.totalAmount.amount).toBe("20.00");
    expect(cart?.lines[0]?.merchandise.title).toBe("Black / L");
    expect(cart?.lines[1]?.merchandise.title).toBe("Default Title");
  });

  it("uses the default option title when a variant has no selected options", () => {
    // Acme-Baby-Cap-2 resolves to a synthesized variant with Title option.
    const cart = buildCart([
      line("Acme-Baby-Cap-2", "Acme-Baby-Cap-2--default", 1),
    ]);
    expect(cart?.lines[0]?.merchandise.title).toBe("Default Title");
  });

  it("merges duplicate direct lines and ignores invalid quantities", () => {
    const cart = buildCart([
      line("Acme-Baby-Cap", "1", 2),
      line("Acme-Baby-Cap", "1", 3),
      line("Acme-Baby-Cap", "2", 1.5),
      line("Acme-Baby-Cap", "3", 0),
    ]);

    expect(cart?.lines).toHaveLength(1);
    expect(cart?.totalQuantity).toBe(5);
    expect(cart?.cost.subtotalAmount.amount).toBe("50.00");
  });
});
