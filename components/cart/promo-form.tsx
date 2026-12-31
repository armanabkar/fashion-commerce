"use client";

import { useState, useTransition } from "react";
import { darkButtonClasses, inputClasses } from "@/lib/styles";
import { applyPromoCode, removePromoCode } from "./actions";

/**
 * Promo-code entry for the cart drawer and checkout summary.
 * Validation and the discount percentage are resolved server-side
 * (see `applyPromoCode` / `lib/data`); this component only collects
 * the code and shows the action's message.
 */
export default function PromoForm({ promoCode }: { promoCode?: string }) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (promoCode) {
    return (
      <div className="mb-3 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm dark:border-green-900 dark:bg-green-950">
        <span>
          Promo <strong>{promoCode}</strong> applied
        </span>
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              setMessage(await removePromoCode());
            })
          }
          className="font-medium text-red-600 underline-offset-2 hover:underline disabled:opacity-50"
        >
          Remove
        </button>
        {message ? (
          <span className="sr-only" role="status">
            {message}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <form
      className="mb-3"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await applyPromoCode(null, code);
          setMessage(result);
          if (!result) setCode("");
        });
      }}
    >
      <label htmlFor="promo-code" className="sr-only">
        Promo code
      </label>
      <div className="flex gap-2">
        <input
          id="promo-code"
          name="promoCode"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Promo code (try WELCOME10)"
          autoComplete="off"
          className={`uppercase placeholder:normal-case ${inputClasses}`}
        />
        <button
          type="submit"
          disabled={isPending || !code.trim()}
          className={darkButtonClasses}
        >
          Apply
        </button>
      </div>
      {message ? (
        <p role="status" className="mt-1 text-xs text-red-600">
          {message}
        </p>
      ) : null}
    </form>
  );
}
