"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createUrl } from "@/lib/utils";

/**
 * Page links for search/collection results. Preserves every current
 * query param (q, sort, facets) and only swaps `page`.
 */
export default function Pagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (target <= 1) params.delete("page");
    else params.set("page", String(target));
    return createUrl(pathname, params);
  };

  const linkClasses = (active: boolean) =>
    clsx(
      "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
      active
        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
    );
  const disabledClasses =
    "cursor-not-allowed rounded-full px-3 py-1.5 text-sm text-neutral-300 dark:text-neutral-600";

  // 1 … c-1 c c+1 … last window for large result sets.
  const pageNumbers: Array<number | "start-ellipsis" | "end-ellipsis"> = [];
  if (totalPages <= 7) {
    for (let value = 1; value <= totalPages; value += 1)
      pageNumbers.push(value);
  } else {
    pageNumbers.push(1);
    if (page > 2) pageNumbers.push("start-ellipsis");
    for (const value of [page - 1, page, page + 1]) {
      if (value > 1 && value < totalPages) pageNumbers.push(value);
    }
    if (page < totalPages - 1) pageNumbers.push("end-ellipsis");
    pageNumbers.push(totalPages);
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-1"
    >
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className={linkClasses(false)}
          aria-label="Previous page"
        >
          ← Prev
        </Link>
      ) : (
        <span className={disabledClasses} aria-disabled="true">
          ← Prev
        </span>
      )}
      {pageNumbers.map((entry, index) =>
        entry === "start-ellipsis" || entry === "end-ellipsis" ? (
          <span
            key={`${entry}-${index}`}
            aria-hidden="true"
            className="px-1 text-neutral-400"
          >
            …
          </span>
        ) : entry === page ? (
          <span key={entry} aria-current="page" className={linkClasses(true)}>
            {entry}
          </span>
        ) : (
          <Link
            key={entry}
            href={hrefFor(entry)}
            className={linkClasses(false)}
          >
            {entry}
          </Link>
        )
      )}
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className={linkClasses(false)}
          aria-label="Next page"
        >
          Next →
        </Link>
      ) : (
        <span className={disabledClasses} aria-disabled="true">
          Next →
        </span>
      )}
    </nav>
  );
}
