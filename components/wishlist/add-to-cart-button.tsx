"use client";

import { useState, useTransition } from "react";
import { primaryButtonSmClasses } from "@/lib/styles";
import { addWishlistItemToCart } from "./actions";

/** “Add to cart” for a wishlist row (first purchasable variant, server-checked). */
export function AddWishlistItemButton({ handle }: { handle: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            setMessage(await addWishlistItemToCart(handle));
          })
        }
        className={primaryButtonSmClasses}
      >
        {isPending ? "Adding…" : "Add to cart"}
      </button>
      {message ? (
        <span role="status" className="ml-2 text-sm text-red-600">
          {message}
        </span>
      ) : null}
    </>
  );
}
