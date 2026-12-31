import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SizeGuide } from "@/components/product/size-guide";

const guide = {
  unit: "cm",
  columns: ["Chest", "Waist"],
  rows: [
    { size: "S", Chest: "96", Waist: "81" },
    { size: "M", Chest: "102", Waist: "87" },
  ],
};

describe("SizeGuide", () => {
  it("opens a dialog table from the button and closes it", async () => {
    render(<SizeGuide guide={guide} />);
    fireEvent.click(screen.getByRole("button", { name: "Size guide" }));

    expect(await screen.findByText("Size guide (cm)")).toBeInTheDocument();
    expect(screen.getByText("102")).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Chest" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close size guide" }));
    await waitFor(() =>
      expect(screen.queryByText("Size guide (cm)")).toBeNull()
    );
  });
});
