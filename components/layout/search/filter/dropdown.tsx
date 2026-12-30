"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import type { ListItem } from ".";
import { FilterItem } from "./item";

export default function FilterItemDropdown({ list }: { list: ListItem[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openSelect, setOpenSelect] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpenSelect(false);
      }
    };

    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  // Derived during render (previously mirrored into state via an effect,
  // which flashed an empty label and never cleared a stale selection).
  const active =
    list.find(
      (listItem) =>
        ("path" in listItem && pathname === listItem.path) ||
        ("slug" in listItem && searchParams.get("sort") === listItem.slug)
    )?.title ?? "";

  return (
    <div
      className="relative"
      ref={ref}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpenSelect(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={openSelect}
        onClick={() => setOpenSelect((open) => !open)}
        className="flex w-full items-center justify-between rounded border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 dark:border-neutral-800 dark:bg-black dark:text-neutral-100"
      >
        <span>{active}</span>
        <ChevronDownIcon className="h-4" aria-hidden="true" />
      </button>
      {openSelect && (
        <div
          role="listbox"
          onClick={() => {
            setOpenSelect(false);
          }}
          className="absolute z-40 w-full rounded-b-md border border-t-0 border-neutral-200 bg-white p-4 shadow-md dark:border-neutral-800 dark:bg-black"
        >
          {list.map((item: ListItem) => (
            <FilterItem key={item.title} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
