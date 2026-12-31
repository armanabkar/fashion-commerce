import { ReadonlyURLSearchParams } from "next/navigation";

/**
 * `baseUrl` is the absolute origin used for metadataBase, sitemap and robots.
 *
 * Resolution order:
 * 1. `NEXT_PUBLIC_SITE_URL` — full URL; keeps its protocol (http or https).
 * 2. `NEXT_PUBLIC_VERCEL_URL` / `VERCEL_URL` — bare host, gets https://.
 * 3. Fallback `http://localhost:3000` for local development.
 *
 * Trailing slashes are always removed so callers can safely append paths.
 */
const normalizeBaseUrl = (url: string): string => {
  const trimmed = url.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

/**
 * Picks the first environment variable that is non-empty after trimming.
 * `NEXT_PUBLIC_SITE_URL="   "` should fall through to the Vercel fallback
 * instead of turning into the invalid origin `https://`.
 */
const firstNonEmpty = (
  ...values: Array<string | undefined>
): string | undefined => {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
};

const configuredBaseUrl = firstNonEmpty(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_VERCEL_URL,
  process.env.VERCEL_URL
);

export const baseUrl = configuredBaseUrl
  ? normalizeBaseUrl(configuredBaseUrl)
  : "http://localhost:3000";

/**
 * Creates a URL by combining a pathname and URLSearchParams.
 *
 * @param pathname - The pathname to use for the URL
 * @param params - The URLSearchParams to use for the URL
 * @returns A URL string
 */
export const createUrl = (
  pathname: string,
  params: URLSearchParams | ReadonlyURLSearchParams
): string => {
  const paramsString = params.toString();

  if (!paramsString.length) return pathname;

  // Join with "&" when the pathname already carries a query string,
  // and don't add a separator at all if it already ends with one.
  const separator = !pathname.includes("?")
    ? "?"
    : pathname.endsWith("?") || pathname.endsWith("&")
      ? ""
      : "&";

  return `${pathname}${separator}${paramsString}`;
};
