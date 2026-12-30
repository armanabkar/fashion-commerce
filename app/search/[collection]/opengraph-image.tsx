import OpengraphImage from "@/components/opengraph-image";

export const alt = "Collection preview image";

export default async function Image({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  const title = collection
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return OpengraphImage({ title });
}
