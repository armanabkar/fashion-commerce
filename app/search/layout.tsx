import Footer from "@/components/layout/footer";
import Collections from "@/components/layout/search/collections";
import FilterList from "@/components/layout/search/filter";
import Facets from "@/components/layout/search/filter/facets";
import { sorting } from "@/lib/constants";
import { getAllProducts } from "@/lib/data";
import { deriveFacetValues } from "@/lib/facets";
import { Suspense } from "react";
import ChildrenWrapper from "./children-wrapper";

export default async function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Facet values (sizes/colors present in the catalog) for the filters
  // sidebar; per-request cached via the data layer.
  const { sizes, colors } = deriveFacetValues(await getAllProducts());

  return (
    <>
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 px-4 pb-4 text-neutral-900 lg:px-6 md:flex-row dark:text-neutral-100">
        <div className="order-first w-full flex-none md:max-w-[200px]">
          <Collections />
          <Suspense fallback={null}>
            <Facets sizes={sizes} colors={colors} />
          </Suspense>
        </div>
        <div className="order-last min-h-screen w-full md:order-none">
          <Suspense fallback={children}>
            <ChildrenWrapper>{children}</ChildrenWrapper>
          </Suspense>
        </div>
        <div className="order-none flex-none md:order-last md:w-[125px]">
          <FilterList list={sorting} title="Sort by" />
        </div>
      </div>
      <Footer />
    </>
  );
}
