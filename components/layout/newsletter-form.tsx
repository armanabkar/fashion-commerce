"use client";

import { useState, useTransition } from "react";
import { darkButtonClasses, inputClasses } from "@/lib/styles";
import { subscribeToNewsletter } from "./newsletter-actions";

/** Footer newsletter signup (demo: records nothing, see newsletter-actions). */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isSuccess = message?.startsWith("You're in");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await subscribeToNewsletter(email);
          setMessage(result);
          if (result?.startsWith("You're in")) setEmail("");
        });
      }}
      className="w-full max-w-xs"
    >
      <h3 className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Get 10% off your first order
      </h3>
      <p className="mb-3 text-xs leading-relaxed">
        Join the list for new drops and subscriber-only offers. No spam.
      </p>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          name="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
          autoComplete="email"
          className={`min-w-0 ${inputClasses}`}
        />
        <button
          type="submit"
          disabled={isPending || !email.trim()}
          className={darkButtonClasses}
        >
          {isPending ? "Joining…" : "Join"}
        </button>
      </div>
      {message ? (
        <p
          role="status"
          className={`mt-2 text-xs ${isSuccess ? "text-green-600" : "text-red-600"}`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
