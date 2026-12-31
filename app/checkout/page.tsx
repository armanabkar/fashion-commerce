import Footer from "@/components/layout/footer";
import CheckoutClient from "@/components/checkout/checkout-client";
import { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { CART_COOKIE, parseStoredCart } from "@/lib/cart";
import { getShippingOptions, resolveCart } from "@/lib/data";

export const metadata: Metadata = {
  title: "Checkout",
  robots: {
    index: false,
    follow: false,
  },
};

async function CheckoutContent() {
  const cookieStore = await cookies();
  const [cart, shippingOptions] = await Promise.all([
    resolveCart(parseStoredCart(cookieStore.get(CART_COOKIE)?.value)),
    getShippingOptions(),
  ]);

  return <CheckoutClient cart={cart} shippingOptions={shippingOptions} />;
}

export default function Checkout() {
  return (
    <div className="mx-auto max-w-screen-2xl">
      <div className="px-4 pb-8 lg:px-6">
        <div className="mb-6 flex flex-col rounded-lg border border-neutral-200 bg-white p-4 md:p-8 lg:flex-row lg:gap-8 dark:border-neutral-800 dark:bg-black">
          <div className="mb-6 w-full p-4 md:p-8">
            <Suspense
              fallback={
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Loading your order…
                </p>
              }
            >
              <CheckoutContent />
            </Suspense>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
