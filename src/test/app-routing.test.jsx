import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";

afterEach(() => {
  cleanup();
  window.history.pushState({}, "", "/");
});

describe("App routing", () => {
  it("renders the portfolio at / instead of the not-found page", () => {
    window.history.pushState({}, "", "/");
    render(<App />);
    expect(screen.queryByText("Page not found")).toBeNull();
    expect(screen.getAllByText("Ankush Kumar").length).toBeGreaterThan(0);
  });

  it("shows the not-found page for unknown routes", () => {
    window.history.pushState({}, "", "/nope");
    render(<App />);
    expect(screen.getByText("Page not found")).toBeTruthy();
  });
});
