import { cookies } from "next/headers";
import CartModal from "./cart-modal";
import { CART_COOKIE, parseStoredCart } from "@/lib/cart";
import { resolveCart } from "@/lib/data";

export default async function Cart() {
  const cookieStore = await cookies();
  const cart = await resolveCart(
    parseStoredCart(cookieStore.get(CART_COOKIE)?.value)
  );

  return <CartModal cart={cart} />;
}
