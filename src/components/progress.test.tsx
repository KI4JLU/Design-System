import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Progress } from "./progress";

// ORACLES: the numbers written out in each case; what assistive tech reads (role, name).
describe("Progress", () => {
  it("is a progress bar with its name", () => {
    render(<Progress value={40} aria-label="Hochladen" />);
    expect(screen.getByRole("progressbar", { name: "Hochladen" })).toBeInTheDocument();
  });

  it("moves its indicator by the share still to do", () => {
    const { container } = render(<Progress value={25} aria-label="Hochladen" />);
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    expect(indicator.style.transform).toBe("translateX(-75%)");
  });

  it("shows an empty bar without a value", () => {
    const { container } = render(<Progress aria-label="Hochladen" />);
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    expect(indicator.style.transform).toBe("translateX(-100%)");
  });
});
