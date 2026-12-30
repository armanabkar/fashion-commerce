import { createUrl } from "@/lib/utils";
import { describe, it, expect } from "vitest";

describe("createUrl", () => {
  it("should return pathname only when searchParams is empty", () => {
    const pathname = "/path/to/resource";
    const searchParams = new URLSearchParams();
    expect(createUrl(pathname, searchParams)).toBe(pathname);
  });

  it("should append searchParams to pathname", () => {
    const pathname = "/path/to/resource";
    const searchParams = new URLSearchParams({
      param1: "value1",
      param2: "value2",
    });
    expect(createUrl(pathname, searchParams)).toBe(
      "/path/to/resource?param1=value1&param2=value2"
    );
  });

  it("should handle special characters in searchParams", () => {
    const pathname = "/path/to/resource";
    const searchParams = new URLSearchParams({
      param1: "value1!",
      param2: "value2@",
    });
    expect(createUrl(pathname, searchParams)).toBe(
      "/path/to/resource?param1=value1%21&param2=value2%40"
    );
  });

  it("should append searchParams to pathname even if pathname already contains query string", () => {
    const pathname = "/path/to/resource?existingParam=existingValue";
    const searchParams = new URLSearchParams({
      param1: "value1",
      param2: "value2",
    });
    expect(createUrl(pathname, searchParams)).toBe(
      "/path/to/resource?existingParam=existingValue&param1=value1&param2=value2"
    );
  });

  it("should handle duplicate parameters in pathname and searchParams", () => {
    const pathname = "/path/to/resource?param1=existingValue";
    const searchParams = new URLSearchParams({
      param1: "newValue",
      param2: "value2",
    });
    expect(createUrl(pathname, searchParams)).toBe(
      "/path/to/resource?param1=existingValue&param1=newValue&param2=value2"
    );
  });
});

