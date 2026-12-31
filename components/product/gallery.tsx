"use client";

import { Dialog, Transition } from "@headlessui/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { GridTileImage } from "@/components/grid/grid-tile-image";
import Image from "next/image";
import { Fragment, useCallback, useEffect, useState } from "react";

/**
 * Product gallery: main image with prev/next controls, ←/→ keyboard
 * navigation, thumbnails, and a click-to-zoom lightbox that shares the
 * same index state (closing the lightbox keeps the selected image).
 */
export function Gallery({
  images,
}: {
  images: { src: string; altText: string }[];
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Clamp during render instead of mirroring into state with an effect, so
  // a shrinking image list can never leave an out-of-range index behind.
  const currentIndex =
    images.length === 0 ? 0 : Math.min(selectedIndex, images.length - 1);
  const isFirstIndex = currentIndex === 0;
  const isLastIndex = currentIndex >= images.length - 1;

  const currentImage = images[currentIndex];

  const nextImage = useCallback(() => {
    if (isLastIndex) return;
    setSelectedIndex(currentIndex + 1);
  }, [currentIndex, isLastIndex]);

  const previousImage = useCallback(() => {
    if (isFirstIndex) return;
    setSelectedIndex(currentIndex - 1);
  }, [currentIndex, isFirstIndex]);

  // Keyboard navigation (←/→) unless the user is typing somewhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }
      if (event.key === "ArrowRight") nextImage();
      else if (event.key === "ArrowLeft") previousImage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nextImage, previousImage]);

  const navButtonClasses =
    "flex h-11 w-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <>
      <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden">
        {currentImage && (
          <button
            type="button"
            aria-label={`Zoom image ${currentIndex + 1}: ${currentImage.altText}`}
            onClick={() => setIsZoomOpen(true)}
            className="h-full w-full cursor-zoom-in"
          >
            <Image
              className="h-full w-full object-contain"
              fill
              sizes="(min-width: 1024px) 66vw, 100vw"
              alt={currentImage.altText}
              src={currentImage.src}
              loading="eager"
              fetchPriority="high"
            />
          </button>
        )}
        {images.length > 1 ? (
          <div className="absolute bottom-[15%] flex w-full justify-center">
            <div className="mx-auto flex h-11 items-center rounded-full border border-neutral-200 bg-neutral-50/80 text-neutral-600 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
              <button
                type="button"
                aria-label="Previous product image"
                disabled={isFirstIndex}
                onClick={previousImage}
                className={navButtonClasses}
              >
                <ArrowLeftIcon className="h-5" />
              </button>
              <div className="mx-1 h-6 w-px bg-neutral-500"></div>
              <button
                type="button"
                aria-label="Next product image"
                disabled={isLastIndex}
                onClick={nextImage}
                className={navButtonClasses}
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

      <Transition show={isZoomOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setIsZoomOpen(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="transition-opacity duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/70" aria-hidden="true" />
          </Transition.Child>
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="transition-all duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="transition-all duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="relative max-h-[90vh] w-full max-w-3xl">
                <Dialog.Title className="sr-only">
                  {currentImage
                    ? `Zoomed image ${currentIndex + 1}: ${currentImage.altText}`
                    : "Zoomed product image"}
                </Dialog.Title>
                <button
                  type="button"
                  aria-label="Close zoom"
                  onClick={() => setIsZoomOpen(false)}
                  className="absolute -top-2 right-0 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-900 shadow dark:bg-neutral-900 dark:text-white"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
                {currentImage ? (
                  <Image
                    src={currentImage.src}
                    alt={currentImage.altText}
                    width={1200}
                    height={1200}
                    sizes="90vw"
                    className="mx-auto max-h-[85vh] w-auto rounded-lg object-contain"
                  />
                ) : null}
                {images.length > 1 ? (
                  <div className="mt-4 flex items-center justify-center gap-2 text-white">
                    <button
                      type="button"
                      aria-label="Previous product image"
                      disabled={isFirstIndex}
                      onClick={previousImage}
                      className={`${navButtonClasses} rounded-full bg-white/10`}
                    >
                      <ArrowLeftIcon className="h-5" />
                    </button>
                    <span className="text-sm">
                      {currentIndex + 1} / {images.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next product image"
                      disabled={isLastIndex}
                      onClick={nextImage}
                      className={`${navButtonClasses} rounded-full bg-white/10`}
                    >
                      <ArrowRightIcon className="h-5" />
                    </button>
                  </div>
                ) : null}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
