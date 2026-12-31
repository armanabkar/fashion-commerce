import Link from "next/link";
import { GridTileImage } from "./grid/tile";
import { getCarouselProducts } from "@/lib/data";
import { productBadge, productCompareAtAmount } from "@/lib/utils";
import { WishlistButton } from "@/components/wishlist/wishlist-button";

export async function Carousel() {
  const products = await getCarouselProducts();
  if (!products.length) return null;

  // Triplicated so the marquee animation (see globals.css
  // --animate-carousel) loops seamlessly every third of the track.
  const carouselProducts = [...products, ...products, ...products];

  return (
    <div className="w-full overflow-x-auto pb-6 pt-1">
      <ul className="flex animate-carousel gap-4 hover:[animation-play-state:paused] motion-reduce:animate-none">
        {carouselProducts.map((product, i) => {
          // Only the first copy is real content; the repeats exist to make
          // the marquee loop seamlessly and are hidden from assistive tech
          // and keyboard navigation.
          const isClone = i >= products.length;
          return (
            <li
              key={`${product.handle}-${i}`}
              aria-hidden={isClone || undefined}
              className="relative aspect-square h-[30vh] max-h-[275px] w-2/3 max-w-[475px] flex-none md:w-1/3"
            >
              <Link
                href={`/product/${product.handle}`}
                tabIndex={isClone ? -1 : undefined}
                className="relative h-full w-full"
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
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                />
              </Link>
              {!isClone ? (
                <WishlistButton handle={product.handle} title={product.title} />
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
