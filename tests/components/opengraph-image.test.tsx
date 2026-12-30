import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { Mock } from "vitest";
import getOpenGraphImage from "@/components/opengraph-image";
import { ImageResponse } from "next/og";

vi.mock("@/components/icons/logo", () => ({
  default: () => <svg data-testid="logo-icon" />,
}));

// Mock ImageResponse class to inspect its constructor arguments
vi.mock("next/og", () => {
  return {
    ImageResponse: vi.fn(),
  };
});

describe("getOpenGraphImage", () => {
  const mockFontData = new ArrayBuffer(8);
  const originalFetch = global.fetch;
  const originalSiteName = process.env.SITE_NAME;

  beforeEach(() => {
    vi.resetAllMocks();
    global.fetch = vi.fn(() =>
      Promise.resolve({
        arrayBuffer: () => Promise.resolve(mockFontData),
      })
    ) as Mock;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalSiteName === undefined) {
      delete process.env.SITE_NAME;
    } else {
      process.env.SITE_NAME = originalSiteName;
    }
  });

  const lastCall = () =>
    (ImageResponse as unknown as Mock).mock.calls.at(-1) as [
      { props: { children: Array<{ props: { children: string } }> } },
      { width: number; height: number; fonts: unknown[] },
    ];

  it("uses the provided titleOverride when given", async () => {
    const title = "Custom Title";

    await getOpenGraphImage({ title });

    const [jsx, config] = lastCall();

    expect(jsx.props.children[1]?.props.children).toBe(title);
    expect(config).toMatchObject({
      width: 1200,
      height: 630,
    });
  });

  it("uses process.env.SITE_NAME when titleOverride is not provided", async () => {
    const fallbackTitle = "My Default Site";
    process.env.SITE_NAME = fallbackTitle;

    await getOpenGraphImage();

    const [jsx] = lastCall();

    expect(jsx.props.children[1]?.props.children).toBe(fallbackTitle);
  });

  it("falls back to a default title when neither override nor env is set", async () => {
    delete process.env.SITE_NAME;

    await getOpenGraphImage();

    const [jsx] = lastCall();

    expect(jsx.props.children[1]?.props.children).toBe("Fashion Commerce");
  });

  it("fetches and embeds the Inter font", async () => {
    await getOpenGraphImage({ title: "Test" });

    const [, config] = lastCall();

    expect(global.fetch).toHaveBeenCalled();
    expect(config.fonts[0]).toMatchObject({
      name: "Inter",
      weight: 700,
      style: "normal",
      data: mockFontData,
    });
  });

  it("constructs a single ImageResponse", async () => {
    await getOpenGraphImage({ title: "Hello" });
    expect(ImageResponse).toHaveBeenCalledTimes(1);
  });
});
