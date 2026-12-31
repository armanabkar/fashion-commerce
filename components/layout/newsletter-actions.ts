"use server";

/**
 * Newsletter signup Server Action. Validates the email defensively,
 * then delegates persistence to the data layer (`subscribeNewsletter`:
 * records nothing in demo mode, POSTs to the backend in http mode).
 * Never throws for user/input errors.
 */

import { subscribeNewsletter } from "@/lib/data";

export async function subscribeToNewsletter(
  email: unknown
): Promise<string | null> {
  if (typeof email !== "string") return "Please enter a valid email address.";
  const trimmed = email.trim();
  if (
    trimmed.length < 3 ||
    trimmed.length > 254 ||
    !trimmed.includes("@") ||
    trimmed.includes(" ")
  ) {
    return "Please enter a valid email address.";
  }

  try {
    const ok = await subscribeNewsletter(trimmed);
    return ok
      ? "You're in! Watch your inbox for your welcome offer."
      : "Something went wrong signing you up. Please try again.";
  } catch (error) {
    console.error("Failed to subscribe to newsletter:", error);
    return "Something went wrong signing you up. Please try again.";
  }
}
