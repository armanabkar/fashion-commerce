"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import type { SizeGuide as SizeGuideData } from "@/lib/types";

/**
 * Size-guide modal for the product page. Rendered (from the variant
 * selector) next to the Size option; content comes from the product's
 * own `sizeGuide`, or the generic default chart in lib/constants.
 */
export function SizeGuide({ guide }: { guide: SizeGuideData }) {
  const [isOpen, setIsOpen] = useState(false);
  const columns =
    guide.columns.length > 0
      ? guide.columns
      : Object.keys(guide.rows[0] ?? {}).filter((key) => key !== "size");

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-2 text-xs font-medium text-neutral-500 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        Size guide
      </button>
      <Transition show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setIsOpen(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="transition-opacity duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          </Transition.Child>
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="transition-all duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="transition-all duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="max-h-[80vh] w-full max-w-md overflow-auto rounded-lg bg-white p-6 text-neutral-900 shadow-xl dark:bg-neutral-900 dark:text-neutral-100">
                <div className="mb-4 flex items-center justify-between">
                  <Dialog.Title className="text-lg font-semibold">
                    Size guide{guide.unit ? ` (${guide.unit})` : ""}
                  </Dialog.Title>
                  <button
                    type="button"
                    aria-label="Close size guide"
                    onClick={() => setIsOpen(false)}
                    className="rounded-full px-2 py-1 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-neutral-800">
                      <th scope="col" className="py-2 pr-3 font-semibold">
                        Size
                      </th>
                      {columns.map((column) => (
                        <th
                          key={column}
                          scope="col"
                          className="py-2 pr-3 font-semibold"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {guide.rows.map((row) => (
                      <tr
                        key={row.size}
                        className="border-b border-neutral-100 last:border-0 dark:border-neutral-800/60"
                      >
                        <th scope="row" className="py-2 pr-3 font-medium">
                          {row.size}
                        </th>
                        {columns.map((column) => (
                          <td key={column} className="py-2 pr-3">
                            {row[column] ?? "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">
                  Measurements are garment measurements. Between sizes? Size up
                  for a looser fit.
                </p>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
