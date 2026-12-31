/**
 * Shared class strings for repeated UI patterns (buttons/inputs/pills).
 *
 * These were previously copy-pasted across components with slight drift;
 * keeping the canonical strings here means a hover/focus/disabled change
 * is made in one place. Callers compose layout utilities (flex/block/
 * margins/width) around these cores — padding/text-size variants are
 * separate exports because Tailwind class order does not resolve
 * conflicts the way string concatenation suggests.
 */

/** Primary call-to-action (blue pill): add-to-cart, checkout, modal CTA, errors. */
export const primaryButtonClasses =
  "rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90";

/** Primary CTA in compact form (wishlist rows). */
export const primaryButtonSmClasses =
  "rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

/** Neutral dark pill (promo apply, newsletter join). */
export const darkButtonClasses =
  "flex-none rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-900";

/** Small dark pill (facets price Apply). */
export const darkButtonSmClasses =
  "flex-none rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-neutral-900";

/** Outlined pill (PDP wishlist toggle). */
export const outlineButtonClasses =
  "flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium transition-colors hover:border-neutral-900 dark:border-neutral-700 dark:hover:border-white";

/** Price pill on product tiles/PDP (callers add width/margin classes). */
export const pricePillClasses =
  "rounded-full bg-blue-600 px-3 py-2 text-sm font-medium text-white";

/** Standard text input (checkout fields; callers add margin utilities). */
export const inputClasses =
  "h-10 w-full rounded border border-neutral-200 bg-white px-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600/20 dark:border-neutral-800 dark:bg-black dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-blue-500";

/** Compact text input (facet price bounds). */
export const inputCompactClasses =
  "w-full min-w-0 rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm focus:border-blue-600 focus:outline-hidden dark:border-neutral-800 dark:bg-black dark:text-neutral-100";
