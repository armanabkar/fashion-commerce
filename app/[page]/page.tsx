import type { Metadata } from "next";
import Prose from "@/components/prose";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPageByPath, getPages } from "@/lib/data";

/**
 * Reading `params` at the top of a page would tie the shared App Shell to
 * one URL under Partial Prefetching (Next.js 16.3+), so the read happens in
 * a child behind <Suspense>. The shell + metadata stay reusable across links.
 */

/** Pre-render every static info page at build time. */
export async function generateStaticParams() {
  const pages = await getPages();
  return pages.map((page) => ({ page: page.path }));
}

export async function generateMetadata(props: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = await getPageByPath(params.page);
  if (!page) return notFound();

  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || page.bodySummary,
    openGraph: {
      publishedTime: page.createdAt,
      modifiedTime: page.updatedAt,
      type: "article",
    },
  };
}

function PageSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse space-y-6">
      <div className="h-12 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="space-y-3">
        <div className="h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 w-11/12 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 w-4/5 rounded bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </div>
  );
}

async function PageContent({ params }: { params: Promise<{ page: string }> }) {
  const { page: pagePath } = await params;
  const page = await getPageByPath(pagePath);

  if (!page) return notFound();

  return (
    <>
      <div className="mx-auto max-w-screen-2xl px-4 py-10 lg:px-6">
        <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          {page.title}
        </h1>
        <Prose className="mb-8" html={page.body} />
        <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
          {`This document was last updated on ${new Intl.DateTimeFormat(
            undefined,
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          ).format(new Date(page.updatedAt))}.`}
        </p>
      </div>
    </>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent params={params} />
    </Suspense>
  );
}
