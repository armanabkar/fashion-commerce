"use client";

/**
 * A fallback component to render when there is an error in the app.
 * Next.js passes `{ error, reset }` — `reset` re-renders the segment.
 */
export default function ErrorFallback({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 dark:border-neutral-800 dark:bg-black"
    >
      <h2 className="text-2xl font-semibold tracking-tight">
        Something went wrong!
      </h2>
      <p className="my-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
        There was an issue with our storefront. This could be a temporary issue,
        please try your action again.
      </p>
      {error.digest ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Reference: {error.digest}
        </p>
      ) : null}
      <button
        className="mx-auto mt-6 flex w-full items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
        onClick={reset}
      >
        Try Again
      </button>
    </div>
  );
}
