import clsx from "clsx";
import Image from "next/image";
import TileLabel from "./tile-label";
import type { ComponentProps } from "react";

export function GridTileImage({
  interactive = true,
  isActive,
  label,
  className,
  ...imageProps
}: {
  interactive?: boolean;
  isActive?: boolean;
  label?: {
    title: string;
    amount: string;
    currencyCode: string;
    position?: "bottom" | "center";
    compareAtAmount?: string;
    badge?: string;
  };
} & ComponentProps<typeof Image>) {
  return (
    <div
      className={clsx(
        "group flex h-full w-full items-center justify-center overflow-hidden rounded-lg border bg-white hover:border-blue-600 dark:bg-black",
        {
          relative: label,
          "border-2 border-blue-600": isActive,
          "border-neutral-200 dark:border-neutral-800": !isActive,
        }
      )}
    >
      {imageProps.src ? (
        // eslint-disable-next-line jsx-a11y/alt-text -- `alt` is inherited from `props`, which is being enforced with TypeScript
        <Image
          className={clsx(
            "relative h-full w-full object-contain",
            {
              "transition duration-300 ease-in-out group-hover:scale-105":
                interactive,
            },
            className
          )}
          {...imageProps}
        />
      ) : null}
      {label?.badge ? (
        <span className="absolute left-3 top-3 z-30 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white dark:bg-white dark:text-neutral-900">
          {label.badge}
        </span>
      ) : null}
      {label ? (
        <TileLabel
          title={label.title}
          amount={label.amount}
          currencyCode={label.currencyCode}
          position={label.position}
          compareAtAmount={label.compareAtAmount}
        />
      ) : null}
    </div>
  );
}
