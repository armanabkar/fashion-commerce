"use client";

import { useActionState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { removeItem } from "@/components/cart/actions";
import LoadingDots from "@/components/loading-dots";
import { CartItem } from "@/lib/types";
import { useFormStatus } from "react-dom";

function SubmitButton({ item }: { item: CartItem }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={`Remove ${item.merchandise.product.title} from cart`}
      aria-disabled={pending}
      className={clsx(
        "flex h-[17px] w-[17px] items-center justify-center rounded-full bg-neutral-400 text-white transition-colors duration-200 hover:bg-blue-600 dark:bg-neutral-600 dark:hover:bg-blue-500",
        {
          "cursor-not-allowed px-0": pending,
        }
      )}
    >
      {pending ? (
        <LoadingDots className="bg-white" />
      ) : (
        <XMarkIcon className="mx-[1px] h-4 w-4 text-current" />
      )}
    </button>
  );
}

export function DeleteItemButton({ item }: { item: CartItem }) {
  const [message, formAction] = useActionState(removeItem, null);
  const actionWithItem = formAction.bind(null, item.id);

  return (
    <form action={actionWithItem}>
      <SubmitButton item={item} />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
