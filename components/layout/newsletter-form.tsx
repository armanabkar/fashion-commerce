"use client";

import { useState, useTransition } from "react";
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
          className="h-10 w-full min-w-0 rounded border border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 dark:border-neutral-800 dark:bg-black dark:text-neutral-100"
        />
        <button
          type="submit"
          disabled={isPending || !email.trim()}
          className="flex-none rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-900"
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
