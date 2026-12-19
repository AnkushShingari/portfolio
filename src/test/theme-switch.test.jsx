import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ThemeSwitch } from "@/components/site/theme-switch";
afterEach(cleanup);
describe("portfolio colour modes", () => {
  it("starts in Light with one selected setting", () => {
    render(<ThemeSwitch />);
    expect(document.documentElement.dataset["theme"]).toBe("light");
    expect(screen.getByRole("button", { name: "Light" }).getAttribute("aria-pressed")).toBe("true");
  });
  it.each(["Dim", "Dark"])("applies %s and deselects Light", (label) => {
    render(<ThemeSwitch />);
    fireEvent.click(screen.getByRole("button", { name: label }));
    expect(document.documentElement.dataset["theme"]).toBe(label.toLowerCase());
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button", { name: label }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Light" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });
  it("returns to Light after Dark", () => {
    render(<ThemeSwitch />);
    fireEvent.click(screen.getByRole("button", { name: "Dark" }));
    fireEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(document.documentElement.dataset["theme"]).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
