import { Carousel } from "@/components/carousel";
import Footer from "@/components/layout/footer";
import { ThreeItemGrid } from "@/components/grid/three-items";

export default function Home() {
  return (
    <>
      <h1 className="sr-only">
        {process.env.SITE_NAME ?? "Fashion Commerce"}
      </h1>
      <ThreeItemGrid />
      <Carousel />
      <Footer />
    </>
  );
}
