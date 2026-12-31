import Image from "next/image";
import Link from "next/link";
import Price from "@/components/price";
import { DEFAULT_OPTION, LOW_STOCK_THRESHOLD } from "@/lib/constants";
import type { CartItem } from "@/lib/types";
import { createUrl } from "@/lib/utils";
import { DeleteItemButton } from "./delete-item-button";
import { EditItemQuantityButton } from "./edit-item-quantity-button";

/**
 * One cart line (thumbnail, title/variant, low-stock hint, price,
 * quantity stepper, remove). Shared by the cart drawer and the
 * checkout order summary — these two previously duplicated this exact
 * row; keep them in sync by editing only here. `onProductClick` lets
 * the drawer close itself when navigating from a line.
 */
export default function CartLineItem({
  item,
  onProductClick,
}: {
  item: CartItem;
  onProductClick?: () => void;
}) {
  const merchandiseParams = new URLSearchParams();
  item.merchandise.selectedOptions.forEach(({ name, value }) => {
    if (value !== DEFAULT_OPTION) {
      merchandiseParams.set(name.toLowerCase(), value);
    }
  });
  const productUrl = createUrl(
    `/product/${item.merchandise.product.handle}`,
    merchandiseParams
  );

  const quantityAvailable = item.merchandise.product.variants?.find(
    (variant) => variant.id === item.merchandise.id
  )?.quantityAvailable;
  const isLowStock =
    quantityAvailable !== undefined &&
    quantityAvailable > 0 &&
    quantityAvailable <= LOW_STOCK_THRESHOLD;

  return (
    <li className="flex w-full flex-col border-b border-neutral-200 dark:border-neutral-800">
      <div className="relative flex w-full flex-row justify-between px-1 py-4">
        <div className="absolute z-40 -mt-2 ml-[55px]">
          <DeleteItemButton item={item} />
        </div>
        <Link
          href={productUrl}
          onClick={onProductClick}
          className="z-30 flex flex-row space-x-4"
        >
          <div className="relative h-16 w-16 cursor-pointer overflow-hidden rounded-md border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800">
            <Image
              className="h-full w-full object-cover"
              width={64}
              height={64}
              alt={item.merchandise.product.title}
              src={item.merchandise.product.featuredImage}
            />
          </div>

          <div className="flex flex-1 flex-col text-sm text-neutral-900 dark:text-neutral-100">
            <span className="font-medium leading-tight">
              {item.merchandise.product.title}
            </span>
            {item.merchandise.title !== DEFAULT_OPTION ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                {item.merchandise.title}
              </p>
            ) : null}
            {isLowStock ? (
              <p className="text-xs font-medium text-red-600">
                Only {quantityAvailable} left in stock
              </p>
            ) : null}
          </div>
        </Link>
        <div className="flex h-16 flex-col justify-between">
          <Price
            className="flex justify-end space-y-2 text-right text-sm font-medium"
            amount={item.cost.totalAmount.amount}
            currencyCode={item.cost.totalAmount.currencyCode}
          />
          <div className="ml-auto flex h-9 flex-row items-center rounded-full border border-neutral-200 dark:border-neutral-800">
            <EditItemQuantityButton item={item} type="minus" />
            <p
              className="w-6 text-center"
              aria-label={`Quantity: ${item.quantity}`}
            >
              <span className="w-full text-sm">{item.quantity}</span>
            </p>
            <EditItemQuantityButton item={item} type="plus" />
          </div>
        </div>
      </div>
    </li>
  );
}
