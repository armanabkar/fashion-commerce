import OpengraphImage from "@/components/opengraph-image";
import { getPageByPath } from "@/lib/data";
import { notFound } from "next/navigation";

export const alt = "Page preview image";

export default async function OpengraphImageGenerator({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageData = await getPageByPath(page);

  if (!pageData) {
    return notFound();
  }

  const title = pageData.seo?.title ?? pageData.title;

  return OpengraphImage({ title });
}
