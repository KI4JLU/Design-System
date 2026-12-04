import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusIndicator } from "./status-indicator";

describe("StatusIndicator", () => {
  it("shows a decorative dot in the tone's colour", () => {
    const { container } = render(<StatusIndicator tone="error" />);
    const dot = container.querySelector('[data-slot="status-indicator-dot"]');
    expect(dot).toHaveClass("bg-error", "size-2", "rounded-full");
    expect(dot).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("defaults to the success tone", () => {
    const { container } = render(<StatusIndicator />);
    expect(container.querySelector('[data-slot="status-indicator-dot"]')).toHaveClass("bg-success");
  });

  it("swaps the dot for a labelled spinner while busy", () => {
    const { container } = render(<StatusIndicator busy busyLabel="Synchronisierung" />);
    expect(screen.getByRole("status")).toHaveTextContent("Synchronisierung");
    expect(container.querySelector('[data-slot="status-indicator-dot"]')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("data-busy");
  });

  it("keeps one fixed slot for the dot and the spinner, so the text beside it does not move", () => {
    const { container, rerender } = render(<StatusIndicator />);
    const idle = container.firstElementChild?.className;
    rerender(<StatusIndicator busy />);
    expect(container.firstElementChild?.className).toBe(idle);
    expect(container.firstElementChild).toHaveClass("size-4", "shrink-0");
  });
});
