import { describe, it, expect, vi } from "vitest";

// Point the data layer at the demo adapter explicitly.
vi.stubEnv("DATA_SOURCE", "demo");

import { subscribeToNewsletter } from "@/components/layout/newsletter-actions";

describe("subscribeToNewsletter (real action, demo data layer)", () => {
  it("rejects malformed emails", async () => {
    await expect(subscribeToNewsletter("")).resolves.toBe(
      "Please enter a valid email address."
    );
    await expect(subscribeToNewsletter("no-at-sign")).resolves.toBe(
      "Please enter a valid email address."
    );
    await expect(subscribeToNewsletter("a b@c.d")).resolves.toBe(
      "Please enter a valid email address."
    );
    await expect(subscribeToNewsletter(42)).resolves.toBe(
      "Please enter a valid email address."
    );
  });

  it("accepts a valid email in demo mode (records nothing)", async () => {
    // Success is reported as a friendly message (not null) by this action.
    await expect(
      subscribeToNewsletter(" shopper@example.com ")
    ).resolves.toMatch(/You're in!/);
  });
});
