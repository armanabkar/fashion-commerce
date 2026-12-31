import { Carousel } from "@/components/carousel";
import Footer from "@/components/layout/footer";
import { ThreeItemGrid } from "@/components/grid/three-items";
import RecentlyViewed from "@/components/recently-viewed";
import { getAllProducts } from "@/lib/data";

export default async function Home() {
  const products = await getAllProducts();
  return (
    <>
      <h1 className="sr-only">{process.env.SITE_NAME ?? "Fashion Commerce"}</h1>
      <ThreeItemGrid />
      <Carousel />
      <div className="mx-auto max-w-screen-2xl px-4 lg:px-6">
        <RecentlyViewed products={products} />
      </div>
      <Footer />
    </>
  );
}
