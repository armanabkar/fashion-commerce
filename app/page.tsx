import { Suspense } from "react";
import { Carousel } from "@/components/carousel";
import Footer from "@/components/layout/footer";
import { ThreeItemGrid } from "@/components/grid/three-items";
import RecentlyViewed from "@/components/recently-viewed";
import { getAllProducts } from "@/lib/data";
import { productSummary } from "@/lib/utils";

/**
 * Recently-viewed rail as its own async section behind <Suspense>: the
 * homepage shell and above-the-fold grids render without waiting for
 * this catalog fetch (no waterfall), and only lightweight summaries
 * are serialized to the client.
 */
async function RecentlyViewedSection() {
  const products = await getAllProducts();
  return <RecentlyViewed products={products.map(productSummary)} />;
}

export default function Home() {
  return (
    <>
      <h1 className="sr-only">{process.env.SITE_NAME ?? "Fashion Commerce"}</h1>
      <ThreeItemGrid />
      <Carousel />
      <div className="mx-auto max-w-screen-2xl px-4 lg:px-6">
        <Suspense fallback={null}>
          <RecentlyViewedSection />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
