"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { GridTileImage } from "@/components/grid/tile";
import Image from "next/image";
import { useState } from "react";

export function Gallery({
  images,
}: {
  images: { src: string; altText: string }[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Clamp during render instead of mirroring into state with an effect, so
  // a shrinking image list can never leave an out-of-range index behind.
  const currentIndex =
    images.length === 0
      ? 0
      : Math.min(selectedIndex, images.length - 1);
  const isFirstIndex = currentIndex === 0;
  const isLastIndex = currentIndex >= images.length - 1;

  const currentImage = images[currentIndex];

  const nextImage = () => {
    if (isLastIndex) return;
    setSelectedIndex(currentIndex + 1);
  };

  const previousImage = () => {
    if (isFirstIndex) return;
    setSelectedIndex(currentIndex - 1);
  };

  return (
    <>
      <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden">
        {currentImage && (
          <Image
            className="h-full w-full object-contain"
            fill
            sizes="(min-width: 1024px) 66vw, 100vw"
            alt={currentImage.altText}
            src={currentImage.src}
            loading="eager"
            fetchPriority="high"
          />
        )}
        {images.length > 1 ? (
          <div className="absolute bottom-[15%] flex w-full justify-center">
            <div className="mx-auto flex h-11 items-center rounded-full border border-neutral-200 bg-neutral-50/80 text-neutral-600 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
              <button
                type="button"
                aria-label="Previous product image"
                disabled={isFirstIndex}
                onClick={previousImage}
                className="h-full px-6 transition-all ease-in-out hover:scale-110 hover:text-neutral-900 disabled:opacity-40 dark:hover:text-neutral-100"
              >
                <ArrowLeftIcon className="h-5" />
              </button>
              <div className="mx-1 h-6 w-px bg-neutral-500"></div>
              <button
                type="button"
                aria-label="Next product image"
                disabled={isLastIndex}
                onClick={nextImage}
                className="h-full px-6 transition-all ease-in-out hover:scale-110 hover:text-neutral-900 disabled:opacity-40 dark:hover:text-neutral-100"
              >
                <ArrowRightIcon className="h-5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
      {images.length > 1 ? (
        <ul className="my-12 flex items-center flex-wrap justify-center gap-2 overflow-auto py-1 lg:mb-0">
          {images.map((image, index) => (
            <li key={`${image.src}-${index}`} className="h-20 w-20">
              <button
                type="button"
                aria-label={`Show image ${index + 1}: ${image.altText}`}
                aria-current={index === currentIndex ? "true" : undefined}
                onClick={() => setSelectedIndex(index)}
                className="h-full w-full"
              >
                <GridTileImage
                  alt={image.altText}
                  src={image.src}
                  width={80}
                  height={80}
                  isActive={index === currentIndex}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
