/**
 * Backend configuration, read from server-only environment variables.
 *
 * This module is the only place (besides `lib/utils.ts` for the public site
 * URL) that reads backend-related `process.env` values. Neither variable is
 * prefixed with `NEXT_PUBLIC_`, so the token never reaches the browser.
 *
 * - `DATA_SOURCE` — `demo` (default) serves the local catalog in
 *   `lib/demo-data.ts`; `http` talks to a real backend over REST.
 * - `BACKEND_API_URL` — base URL of that backend (required for `http`),
 *   e.g. `https://api.example.com` or `http://localhost:4000/api`.
 * - `BACKEND_API_TOKEN` — optional bearer token sent to the backend.
 *
 * `API_URL` / `API_TOKEN` are accepted as aliases.
 */

export type DataSource = "demo" | "http";

export type DataConfig = {
  source: DataSource;
  /** Normalized backend base URL (no trailing slash). Only for `http`. */
  apiUrl?: string;
  apiToken?: string;
};

const trimmed = (value: string | undefined): string =>
  value?.trim().replace(/\/+$/, "") ?? "";

export function getDataConfig(
  env: Record<string, string | undefined> = process.env
): DataConfig {
  const raw = trimmed(env.DATA_SOURCE).toLowerCase();

  if (raw === "" || raw === "demo" || raw === "local") {
    return { source: "demo" };
  }

  if (
    raw === "http" ||
    raw === "api" ||
    raw === "remote" ||
    raw === "backend"
  ) {
    const apiUrl = trimmed(env.BACKEND_API_URL ?? env.API_URL);
    if (!apiUrl) {
      throw new Error(
        'DATA_SOURCE=http requires BACKEND_API_URL (e.g. "https://api.example.com"). ' +
          "Set it in .env, or use DATA_SOURCE=demo for the local catalog."
      );
    }
    try {
      // Validate eagerly so a typo fails at the first data read, not per-request.
      new URL(apiUrl);
    } catch {
      throw new Error(
        `BACKEND_API_URL "${apiUrl}" is not a valid URL. Include the protocol, e.g. "https://api.example.com".`
      );
    }
    const apiToken = trimmed(env.BACKEND_API_TOKEN ?? env.API_TOKEN);
    return {
      source: "http",
      apiUrl,
      apiToken: apiToken || undefined,
    };
  }

  throw new Error(
    `Unknown DATA_SOURCE "${raw}". Use "demo" (local catalog) or "http" (BACKEND_API_URL).`
  );
}
