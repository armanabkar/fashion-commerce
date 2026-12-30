import Cart from "@/components/cart";
import OpenCart from "@/components/cart/open-cart";
import LogoSquare from "@/components/logo-square";
import Link from "next/link";
import { Suspense } from "react";
import MobileMenu from "./mobile-menu";
import Search, { SearchSkeleton } from "./search";
import { Menu } from "@/lib/types";
const { HEADER } = process.env;

export default function Navbar() {
  const menu: Menu[] = [
    { title: "All", path: "/search" },
    { title: "T-Shirts", path: "/search/t-shirts" },
    { title: "Pants", path: "/search/pants" },
  ];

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
          {menu.length ? (
            <ul className="hidden gap-6 text-sm font-medium md:flex md:items-center">
              {menu.map((item: Menu) => (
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
          <Suspense fallback={<SearchSkeleton />}>
            <Search />
          </Suspense>
        </div>
        <div className="flex justify-end md:w-1/3">
          <Suspense fallback={<OpenCart />}>
            <Cart />
          </Suspense>
        </div>
      </div>
    </nav>
  );
}
