import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import NewsletterForm from "@/components/layout/newsletter-form";
import { subscribeToNewsletter } from "@/components/layout/newsletter-actions";

vi.mock("@/components/layout/newsletter-actions", () => ({
  subscribeToNewsletter: vi.fn(async () => null),
}));

const mockedSubscribe = vi.mocked(subscribeToNewsletter);

describe("NewsletterForm", () => {
  beforeEach(() => {
    mockedSubscribe.mockClear();
    mockedSubscribe.mockResolvedValue(null);
  });

  it("submits the email and shows the success message", async () => {
    mockedSubscribe.mockResolvedValue(
      "You're in! Watch your inbox for your welcome offer."
    );
    render(<NewsletterForm />);
    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "shopper@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Join" }));
    await waitFor(() =>
      expect(mockedSubscribe).toHaveBeenCalledWith("shopper@example.com")
    );
    expect(await screen.findByText(/You're in!/)).toBeInTheDocument();
    // Input clears after a successful signup.
    expect(screen.getByPlaceholderText("Email address")).toHaveValue("");
  });

  it("shows server errors inline", async () => {
    mockedSubscribe.mockResolvedValue("Please enter a valid email address.");
    render(<NewsletterForm />);
    // Valid per HTML email rules (so jsdom fires submit); the mocked
    // server action returns the error to display.
    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "shopper@bad" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Join" }));
    expect(
      await screen.findByText("Please enter a valid email address.")
    ).toBeInTheDocument();
  });
});
