import { GridTileImage } from "./tile";
import Link from "next/link";
import { Product } from "@/lib/types";
import { getHomepageItems } from "@/lib/data";
import { productBadge, productCompareAtAmount } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist/wishlist-button";

function ThreeItemGridItem({
  item,
  size,
  isPriority,
}: {
  item: Product;
  size: "full" | "half";
  isPriority?: boolean;
}) {
  const imageSizes = {
    full: "(min-width: 768px) 66vw, 100vw",
    half: "(min-width: 768px) 33vw, 100vw",
  };

  return (
    <div
      className={`relative ${
        size === "full"
          ? "md:col-span-4 md:row-span-2"
          : "md:col-span-2 md:row-span-1"
      }`}
    >
      <Link
        className="relative block aspect-square h-full w-full"
        href={`/product/${item.handle}`}
        prefetch={isPriority}
      >
        <GridTileImage
          src={item.featuredImage}
          fill
          sizes={imageSizes[size]}
          loading="eager"
          fetchPriority={isPriority ? "high" : "auto"}
          alt={item.title}
          label={{
            position: size === "full" ? "center" : "bottom",
            title: item.title,
            amount: item.price,
            currencyCode: item.currencyCode,
            compareAtAmount: productCompareAtAmount(item),
            badge: productBadge(item),
          }}
        />
      </Link>
      <WishlistButton handle={item.handle} title={item.title} />
    </div>
  );
}

export async function ThreeItemGrid() {
  const homepageItems = await getHomepageItems();
  const [primaryProduct, secondaryProduct, tertiaryProduct] = homepageItems;

  if (!primaryProduct || !secondaryProduct || !tertiaryProduct) return null;

  // All three tiles sit above the fold, so they load eagerly. Only the
  // primary tile gets high fetch priority.
  return (
    <section className="mx-auto grid max-w-screen-2xl gap-4 px-4 lg:px-6 pb-4 md:grid-cols-6 md:grid-rows-2 lg:max-h-[calc(100vh-200px)]">
      <ThreeItemGridItem size="full" item={primaryProduct} isPriority={true} />
      <ThreeItemGridItem size="half" item={secondaryProduct} />
      <ThreeItemGridItem size="half" item={tertiaryProduct} />
    </section>
  );
}
