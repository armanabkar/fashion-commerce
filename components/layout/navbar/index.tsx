import Cart from "@/components/cart";
import OpenCart from "@/components/cart/open-cart";
import LogoSquare from "@/components/logo-square";
import Link from "next/link";
import { Suspense } from "react";
import MobileMenu from "./mobile-menu";
import SearchInput, { SearchInputSkeleton } from "./search-input";
import { Menu } from "@/lib/types";
import { collectionLinks } from "@/lib/collections";
import WishlistLink from "@/components/wishlist/wishlist-link";
const { HEADER } = process.env;

export default function Navbar() {
  // Derived from the collections source of truth (lib/collections.ts)
  // so the header can never advertise a slug the routes don't handle.
  const menu: Menu[] = [
    { title: "All", path: "/search" },
    ...collectionLinks(),
  ];
  // Fullscreen header shows only the first 3 (All + first two
  // collections); the mobile drawer keeps the full list.
  const desktopMenu = menu.slice(0, 3);

  return (
    <nav
      aria-label="Main"
      className="relative flex items-center justify-between p-4 lg:px-6"
    >
      <div className="block flex-none md:hidden">
        <Suspense fallback={null}>
          <MobileMenu menu={menu} />
        </Suspense>
      </div>
      <div className="flex w-full items-center">
        <div className="flex w-full md:w-1/3">
          <Link
            href="/"
            className="mr-2 flex w-full items-center justify-center md:w-auto lg:mr-6"
          >
            <LogoSquare />
            <div className="ml-2 flex-none text-sm font-semibold uppercase tracking-wide text-neutral-900 md:hidden lg:block dark:text-neutral-100">
              {HEADER}
            </div>
          </Link>
          {desktopMenu.length ? (
            <ul className="hidden flex-wrap gap-x-4 gap-y-1 text-sm font-medium md:flex md:items-center">
              {desktopMenu.map((item: Menu) => (
                <li key={item.title}>
                  <Link
                    href={item.path}
                    className="text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-neutral-100"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="hidden justify-center md:flex md:w-1/3">
          <Suspense fallback={<SearchInputSkeleton />}>
            <SearchInput />
          </Suspense>
        </div>
        <div className="flex items-center justify-end gap-1 md:w-1/3">
          <Suspense fallback={null}>
            <WishlistLink />
          </Suspense>
          <Suspense fallback={<OpenCart />}>
            <Cart />
          </Suspense>
        </div>
      </div>
    </nav>
  );
}
