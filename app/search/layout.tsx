import Footer from "@/components/layout/footer";
import Collections from "@/components/layout/search/collections";
import FilterList from "@/components/layout/search/filter";
import Facets from "@/components/layout/search/filter/facets";
import { sorting } from "@/lib/constants";
import { getAllProducts } from "@/lib/data";
import { deriveFacetValues } from "@/lib/facets";
import { Suspense } from "react";
import SearchParamsWrapper from "./search-params-wrapper";

/**
 * Facet values stream in behind <Suspense> so the layout shell and the
 * search results themselves never wait on the catalog fetch done only
 * to derive size/color filter options.
 */
async function FacetsSection() {
  const { sizes, colors } = deriveFacetValues(await getAllProducts());
  return <Facets sizes={sizes} colors={colors} />;
}

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 px-4 pb-4 text-neutral-900 lg:px-6 md:flex-row dark:text-neutral-100">
        <div className="order-first w-full flex-none md:max-w-[200px]">
          <Collections />
          <Suspense fallback={null}>
            <FacetsSection />
          </Suspense>
        </div>
        <div className="order-last min-h-screen w-full md:order-none">
          <Suspense fallback={children}>
            <SearchParamsWrapper>{children}</SearchParamsWrapper>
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
