import { cookies } from "next/headers";
import CartModal from "./modal";
import { CART_COOKIE, buildCart, parseStoredCart } from "@/lib/cart";

export default async function Cart() {
  const cookieStore = await cookies();
  const cart = buildCart(
    parseStoredCart(cookieStore.get(CART_COOKIE)?.value).lines
  );

  return <CartModal cart={cart} />;
}
