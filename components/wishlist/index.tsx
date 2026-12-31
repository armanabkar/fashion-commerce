import { cookies } from "next/headers";
import Link from "next/link";
import { HeartIcon } from "@heroicons/react/24/outline";
import { WISHLIST_COOKIE, parseStoredWishlist } from "@/lib/wishlist";

/** Navbar wishlist link with saved-count badge (server component). */
export default async function WishlistLink() {
  const cookieStore = await cookies();
  const count = parseStoredWishlist(cookieStore.get(WISHLIST_COOKIE)?.value)
    .handles.length;

  return (
    <Link
      href="/wishlist"
      aria-label={count ? `Wishlist, ${count} items` : "Wishlist"}
      className="relative flex h-10 w-10 items-center justify-center"
    >
      <HeartIcon className="h-6 w-6" aria-hidden="true" />
      {count > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold text-white">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
