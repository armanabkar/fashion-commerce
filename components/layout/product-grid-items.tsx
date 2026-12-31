import { GridTileImage } from "@/components/grid/tile";
import Link from "next/link";
import { Product } from "@/lib/types";
import { productBadge, productCompareAtAmount } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist/wishlist-button";

export default function ProductGridItems({
  products,
}: {
  products: Product[];
}) {
  return (
    <>
      {products.map((product) => (
        <li
          key={product.handle}
          className="relative aspect-square transition-opacity animate-fadeIn"
        >
          <WishlistButton handle={product.handle} title={product.title} />
          <Link
            className="relative inline-block h-full w-full"
            href={`/product/${product.handle}`}
          >
            <GridTileImage
              alt={product.title}
              label={{
                title: product.title,
                amount: product.price,
                currencyCode: product.currencyCode,
                compareAtAmount: productCompareAtAmount(product),
                badge: productBadge(product),
              }}
              src={product.featuredImage}
              fill
              sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          </Link>
        </li>
      ))}
    </>
  );
}
