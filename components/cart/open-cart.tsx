import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

export default function OpenCart({
  className,
  quantity,
}: {
  className?: string;
  quantity?: number;
}) {
  return (
    <span className="relative flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-neutral-900 transition-colors dark:border-neutral-800 dark:text-neutral-100">
      <ShoppingCartIcon
        className={clsx(
          "h-4 transition-all ease-in-out hover:scale-110",
          className
        )}
      />

      {quantity ? (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded bg-blue-600 px-1 text-xs font-semibold text-white">
          {quantity}
        </span>
      ) : null}
    </span>
  );
}
