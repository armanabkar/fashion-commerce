"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "@/lib/types";

const FooterMenuItem = ({ item }: { item: Menu }) => {
  const currentPathname = usePathname();
  const isActive = currentPathname === item.path;

  return (
    <li>
      <Link
        href={item.path}
        aria-current={isActive ? "page" : undefined}
        className={clsx(
          "block p-2 text-sm underline-offset-4 transition-colors hover:text-neutral-900 hover:underline md:inline-block dark:hover:text-neutral-100",
          {
            "font-medium text-neutral-900 dark:text-neutral-100": isActive,
          }
        )}
      >
        {item.title}
      </Link>
    </li>
  );
};

export default function FooterMenu({ menu }: { menu: Menu[] }) {
  if (menu.length === 0) return null;

  return (
    <nav aria-label="Footer">
      <ul>
        {menu.map((menuItem: Menu) => (
          <FooterMenuItem key={menuItem.title} item={menuItem} />
        ))}
      </ul>
    </nav>
  );
}
