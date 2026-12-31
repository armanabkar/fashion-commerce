import { describe, it, expect, vi, afterEach } from "vitest";

const loadBaseUrl = async () => {
  vi.resetModules();
  const { baseUrl } = await import("@/lib/utils");
  return baseUrl;
};

describe("baseUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("falls back to localhost when no URL is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(await loadBaseUrl()).toBe("http://localhost:3000");
  });

  it("keeps an explicit protocol and strips trailing slashes", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000///");
    expect(await loadBaseUrl()).toBe("http://localhost:3000");

    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://shop.example.com/");
    expect(await loadBaseUrl()).toBe("https://shop.example.com");
  });

  it("adds https:// to a bare hostname", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "shop.example.com");
    expect(await loadBaseUrl()).toBe("https://shop.example.com");
  });

  it("falls back to Vercel URL variables", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_URL", "preview.vercel.app");
    expect(await loadBaseUrl()).toBe("https://preview.vercel.app");
  });

  it("treats whitespace-only env values as unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "   ");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_URL", "preview.vercel.app");
    expect(await loadBaseUrl()).toBe("https://preview.vercel.app");

    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "   ");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_URL", "  ");
    vi.stubEnv("VERCEL_URL", "   ");
    expect(await loadBaseUrl()).toBe("http://localhost:3000");
  });
});
