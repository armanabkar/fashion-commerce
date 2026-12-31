import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Gallery } from "@/components/product/gallery";

// Next.js <Image> needs the Next runtime; render a plain <img> instead.
vi.mock("next/image", () => ({
  default: (props: {
    alt?: string;
    src: string;
    loading?: "eager" | "lazy";
    fill?: boolean;
    sizes?: string;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={props.alt ?? ""}
      src={props.src}
      className={props.className}
      data-loading={props.loading}
    />
  ),
}));

const images = [
  { src: "/images/1-1.webp", altText: "Image 1" },
  { src: "/images/1-2.webp", altText: "Image 2" },
  { src: "/images/1-3.webp", altText: "Image 3" },
];

const mainImage = (container: HTMLElement) =>
  container.querySelector('img[data-loading="eager"]');

describe("Gallery", () => {
  it("shows the first image as the priority image", () => {
    const { container } = render(<Gallery images={images} />);
    const main = mainImage(container);

    expect(main).toHaveAttribute("src", "/images/1-1.webp");
    expect(main).toHaveAttribute("alt", "Image 1");
  });

  it("disables previous on the first image and next on the last", () => {
    const { container } = render(<Gallery images={images} />);
    const previous = screen.getByRole("button", {
      name: "Previous product image",
    });
    const next = screen.getByRole("button", { name: "Next product image" });

    expect(previous).toBeDisabled();
    expect(next).toBeEnabled();

    fireEvent.click(next);
    fireEvent.click(next);

    expect(mainImage(container)).toHaveAttribute("src", "/images/1-3.webp");
    expect(next).toBeDisabled();
    expect(previous).toBeEnabled();

    fireEvent.click(previous);
    expect(mainImage(container)).toHaveAttribute("src", "/images/1-2.webp");
  });

  it("switches image from the thumbnail list", () => {
    const { container } = render(<Gallery images={images} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Show image 3: Image 3" })
    );

    expect(mainImage(container)).toHaveAttribute("src", "/images/1-3.webp");
    expect(
      screen.getByRole("button", { name: "Show image 3: Image 3" })
    ).toHaveAttribute("aria-current", "true");
  });

  it("clamps the current image when the image list shrinks", () => {
    const { container, rerender } = render(<Gallery images={images} />);

    fireEvent.click(screen.getByRole("button", { name: "Next product image" }));
    fireEvent.click(screen.getByRole("button", { name: "Next product image" }));
    expect(mainImage(container)).toHaveAttribute("src", "/images/1-3.webp");

    rerender(<Gallery images={[images[0]!]} />);
    expect(mainImage(container)).toHaveAttribute("src", "/images/1-1.webp");
  });

  it("hides navigation and thumbnails for a single image", () => {
    render(<Gallery images={[images[0]!]} />);

    expect(
      screen.queryByRole("button", { name: "Next product image" })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("navigates with the arrow keys", () => {
    const { container } = render(<Gallery images={images} />);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(mainImage(container)).toHaveAttribute("src", "/images/1-2.webp");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" }); // clamped at the end
    expect(mainImage(container)).toHaveAttribute("src", "/images/1-3.webp");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(mainImage(container)).toHaveAttribute("src", "/images/1-2.webp");
  });

  it("opens the zoom lightbox from the main image and closes it", async () => {
    render(<Gallery images={images} />);
    fireEvent.click(screen.getByRole("button", { name: /Zoom image 1/ }));
    expect(
      await screen.findByRole("button", { name: "Close zoom" })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close zoom" }));
  });

  it("renders nothing for an empty image list", () => {
    const { container } = render(<Gallery images={[]} />);
    expect(container.querySelector("img")).toBeNull();
  });
});
