import OpengraphImage from "@/components/opengraph-image";
import { getCollectionTitle } from "@/lib/collections";
import { notFound } from "next/navigation";

export const alt = "Collection preview image";

export default async function Image({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  const title = getCollectionTitle(collection);

  // Unknown collection slugs should 404 here just like the page/metadata.
  if (!title) return notFound();

  return OpengraphImage({ title });
}
