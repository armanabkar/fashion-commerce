"use client";

import { useActionState } from "react";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { updateItemQuantity } from "@/components/cart/actions";
import LoadingDots from "@/components/loading-dots";
import { CartItem } from "@/lib/types";
import { useFormStatus } from "react-dom";

function SubmitButton({
  type,
  item,
}: {
  type: "plus" | "minus";
  item: CartItem;
}) {
  const { pending } = useFormStatus();
  const title = item.merchandise.product.title;

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={
        type === "plus"
          ? `Increase quantity of ${title}`
          : `Decrease quantity of ${title}`
      }
      aria-disabled={pending}
      className={clsx(
        "ease flex h-full min-w-[36px] max-w-[36px] flex-none items-center justify-center rounded-full px-2 transition-all duration-200 hover:border-neutral-800 hover:opacity-80",
        {
          "cursor-not-allowed": pending,
          "ml-auto": type === "minus",
        }
      )}
    >
      {pending ? (
        <LoadingDots className="bg-black dark:bg-white" />
      ) : type === "plus" ? (
        <PlusIcon className="h-4 w-4 text-neutral-700 dark:text-neutral-300" />
      ) : (
        <MinusIcon className="h-4 w-4 text-neutral-700 dark:text-neutral-300" />
      )}
    </button>
  );
}

export function EditItemQuantityButton({
  item,
  type,
}: {
  item: CartItem;
  type: "plus" | "minus";
}) {
  const [message, formAction] = useActionState(updateItemQuantity, null);
  const payload = {
    lineId: item.id,
    quantity: type === "plus" ? item.quantity + 1 : item.quantity - 1,
  };
  const actionWithPayload = formAction.bind(null, payload);

  return (
    <form action={actionWithPayload}>
      <SubmitButton type={type} item={item} />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
    </form>
  );
}
