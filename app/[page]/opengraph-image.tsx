import OpengraphImage from "@/components/opengraph-image";
import { pages } from "@/lib/testData";
import { notFound } from "next/navigation";

export const alt = "Page preview image";

export default async function OpengraphImageGenerator({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageData = pages.find((item) => item.path === page);

  if (!pageData) {
    return notFound();
  }

  const title = pageData.seo?.title ?? pageData.title;

  return OpengraphImage({ title });
}
