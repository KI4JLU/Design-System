import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Progress } from "./progress";

// ORACLES: the numbers written out in each case; what assistive tech reads (role, value, name).
describe("Progress", () => {
  it("is a progress bar with its value and name", () => {
    render(<Progress value={40} aria-label="Hochladen" />);
    const bar = screen.getByRole("progressbar", { name: "Hochladen" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("moves its indicator by the share still to do", () => {
    const { container } = render(<Progress value={25} aria-label="Hochladen" />);
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    expect(indicator.style.transform).toBe("translateX(-75%)");
  });

  it("scales the bar by the maximum it is given, as the value it announces", () => {
    const { container } = render(<Progress value={50} max={200} aria-label="Hochladen" />);
    const bar = screen.getByRole("progressbar", { name: "Hochladen" });
    expect(bar).toHaveAttribute("aria-valuenow", "50");
    expect(bar).toHaveAttribute("aria-valuemax", "200");
    // 50 of 200 is a quarter.
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    expect(indicator.style.transform).toBe("translateX(-75%)");
  });

  it("treats a value beyond the maximum as complete, for the bar and for what it announces", () => {
    const { container } = render(<Progress value={150} aria-label="Hochladen" />);
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    expect(indicator.style.transform).toBe("translateX(-0%)");
    // Not indeterminate: Radix got the same value.
    expect(screen.getByRole("progressbar", { name: "Hochladen" })).toHaveAttribute("aria-valuenow", "100");
  });

  it("falls back on Radix's maximum of 100 for a maximum that is not above 0", () => {
    const { container } = render(<Progress value={0} max={0} aria-label="Hochladen" />);
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    // Not `translateX(-NaN%)`, which the browser drops, leaving a full bar.
    expect(indicator.style.transform).toBe("translateX(-100%)");
    expect(screen.getByRole("progressbar", { name: "Hochladen" })).toHaveAttribute("aria-valuemax", "100");
  });

  it("shows an empty bar without a value", () => {
    const { container } = render(<Progress aria-label="Hochladen" />);
    const indicator = container.querySelector("[data-slot='progress-indicator']") as HTMLElement;
    expect(indicator.style.transform).toBe("translateX(-100%)");
  });
});
