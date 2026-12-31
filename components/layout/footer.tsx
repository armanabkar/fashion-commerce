import { cacheLife } from "next/cache";
import Link from "next/link";
import FooterMenu from "./footer-menu";
import LogoSquare from "../logo-square";
import { getMenu } from "@/lib/data";
import NewsletterForm from "./newsletter-form";

const { COMPANY_NAME, SITE_NAME, OWNER_NAME } = process.env;

/**
 * `new Date()` cannot be read directly during prerendering under Cache
 * Components, so the copyright year is cached and refreshed daily.
 */
async function getCopyrightYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Footer() {
  const [menu, currentYear] = await Promise.all([
    getMenu(),
    getCopyrightYear(),
  ]);
  const copyrightDate = 2024 + (currentYear > 2024 ? `-${currentYear}` : "");
  const copyrightName = COMPANY_NAME || SITE_NAME || "";

  return (
    <footer className="text-sm text-neutral-500 dark:text-neutral-400">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 border-t border-neutral-200 px-6 py-12 text-sm md:flex-row md:gap-12 md:px-4 min-[1320px]:px-0 dark:border-neutral-800">
        <div>
          <Link
            className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-neutral-900 md:pt-1 dark:text-neutral-100"
            href="/"
          >
            <LogoSquare size="sm" />
            <span>{SITE_NAME}</span>
          </Link>
        </div>
        <FooterMenu menu={menu} />
        <div className="md:ml-auto">
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-neutral-200 py-6 text-sm dark:border-neutral-800">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-1 px-4 md:flex-row md:gap-0 md:px-4 min-[1320px]:px-0">
          <p className="text-center">
            &copy; {copyrightDate} {copyrightName}
            {copyrightName.length && !copyrightName.endsWith(".")
              ? "."
              : ""}{" "}
            All rights reserved.
          </p>
          <p className="md:ml-auto">
            <span className="font-medium text-neutral-900 dark:text-neutral-100">
              Designed by ▲ {OWNER_NAME}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
