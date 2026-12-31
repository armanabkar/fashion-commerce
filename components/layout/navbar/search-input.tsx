"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useSearchParams } from "next/navigation";
import Form from "next/form";

export default function SearchInput() {
  const searchParams = useSearchParams();

  return (
    <Form
      action="/search"
      role="search"
      aria-label="Product search"
      className="relative w-full lg:w-80 xl:w-full"
    >
      <input
        key={searchParams?.get("q")}
        type="search"
        name="q"
        aria-label="Search for products"
        placeholder="Search for products..."
        autoComplete="off"
        defaultValue={searchParams?.get("q") || ""}
        className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-transparent dark:text-neutral-100 dark:placeholder:text-neutral-500"
      />
      <div
        className="absolute right-0 top-0 mr-3 flex h-full items-center"
        aria-hidden="true"
      >
        <MagnifyingGlassIcon className="h-4 text-neutral-500 dark:text-neutral-400" />
      </div>
    </Form>
  );
}

export function SearchInputSkeleton() {
  return (
    <form
      role="search"
      aria-hidden="true"
      className="relative w-full lg:w-80 xl:w-full"
    >
      <input
        disabled
        tabIndex={-1}
        placeholder="Search for products..."
        className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-800 dark:bg-transparent dark:text-neutral-100 dark:placeholder:text-neutral-500"
      />
      <div
        className="absolute right-0 top-0 mr-3 flex h-full items-center"
        aria-hidden="true"
      >
        <MagnifyingGlassIcon className="h-4 text-neutral-500 dark:text-neutral-400" />
      </div>
    </form>
  );
}
