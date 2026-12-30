"use client";

import "./globals.css";

/**
 * Last-resort boundary for errors thrown by the root layout itself
 * (which app/error.tsx cannot catch). Must render its own <html>/<body>.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 font-sans text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
        <div
          role="alert"
          className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 dark:border-neutral-800 dark:bg-black"
        >
          <h2 className="text-2xl font-semibold tracking-tight">
            Something went wrong!
          </h2>
          <p className="my-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            There was an issue with our storefront. This could be a temporary
            issue, please try your action again.
          </p>
          <button
            className="mx-auto mt-6 flex w-full items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
            onClick={reset}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
