"use client";

import clsx from "clsx";
import type { SortFilterItem } from "@/lib/constants";
import { createUrl } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ListItem, PathFilterItem } from ".";

function PathFilterItem({ item }: { item: PathFilterItem }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = pathname === item.path;
  const newParams = new URLSearchParams(searchParams.toString());

  newParams.delete("q");

  const className = clsx(
    "w-full text-sm text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-neutral-100",
    {
      "font-medium text-neutral-900 underline underline-offset-4 dark:text-neutral-100":
        active,
    }
  );

  return (
    <li className="mt-2 flex">
      {active ? (
        <p aria-current="page" className={className}>
          {item.title}
        </p>
      ) : (
        <Link
          href={createUrl(item.path, newParams)}
          aria-current={undefined}
          className={className}
        >
          {item.title}
        </Link>
      )}
    </li>
  );
}

function SortFilterItem({ item }: { item: SortFilterItem }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("sort") === item.slug;
  // Preserve q/facets across sort changes; reset pagination.
  const params = new URLSearchParams(searchParams.toString());
  params.delete("page");
  if (item.slug) params.set("sort", item.slug);
  else params.delete("sort");
  const href = createUrl(pathname, params);

  const className = clsx(
    "w-full text-sm text-neutral-600 transition-colors hover:text-neutral-900 hover:underline hover:underline-offset-4 dark:text-neutral-400 dark:hover:text-neutral-100",
    {
      "font-medium text-neutral-900 underline underline-offset-4 dark:text-neutral-100":
        active,
    }
  );

  return (
    <li className="mt-2 flex text-sm">
      {active ? (
        <p aria-current="true" className={className}>
          {item.title}
        </p>
      ) : (
        <Link href={href} className={className}>
          {item.title}
        </Link>
      )}
    </li>
  );
}

export function FilterItem({ item }: { item: ListItem }) {
  return "path" in item ? (
    <PathFilterItem item={item} />
  ) : (
    <SortFilterItem item={item} />
  );
}
