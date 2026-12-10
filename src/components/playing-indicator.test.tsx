import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { PlayingIndicator } from "./playing-indicator";

// ORACLE: ki-chat's css/transcript.css (read 8.12.2026): `.playing-animation svg .arc-1/.arc-2`,
// `volume-arc-1/2 0.9s infinite step-end`, the arcs coming in at a third and two thirds.
describe("PlayingIndicator", () => {
  it("is a decorative speaker whose two arcs animate, only where motion is wanted", () => {
    const { container } = render(<PlayingIndicator />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("size-4");
    expect(container.querySelector('[data-arc="1"]')).toHaveClass("motion-safe:animate-playing-arc-1");
    expect(container.querySelector('[data-arc="2"]')).toHaveClass("motion-safe:animate-playing-arc-2");
  });

  it("stands still with both arcs when not animated", () => {
    const { container } = render(<PlayingIndicator animated={false} />);
    expect(container.querySelector('[data-arc="1"]')?.getAttribute("class") ?? "").not.toContain("animate");
    expect(container.querySelector('[data-arc="2"]')?.getAttribute("class") ?? "").not.toContain("animate");
  });
});
