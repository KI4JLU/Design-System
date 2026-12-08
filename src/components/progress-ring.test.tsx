import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressRing } from "./progress-ring";

describe("ProgressRing", () => {
  it.each([[-2, 0], [62, 62], [104, 100], [NaN, 0]])("reports %s on a determinate scale", (input, value) => {
    render(<ProgressRing aria-label="Kontext" value={input} />);
    const ring = screen.getByRole("progressbar", { name: "Kontext" });
    expect(ring).toHaveAttribute("aria-valuenow", String(value));
    expect(ring).toHaveAttribute("aria-valuemin", "0");
    expect(ring).toHaveAttribute("aria-valuemax", "100");
    expect(ring.querySelector("line")).toBeNull();
  });

  it("keeps the tick in place when the arc crosses it", () => {
    const ring = (value: number) => <><span id="label">Kontext</span><ProgressRing aria-labelledby="label" threshold={80} value={value} /></>;
    const { rerender } = render(ring(62));
    const element = screen.getByRole("progressbar", { name: "Kontext" });
    const tick = element.querySelector("line")!;
    expect(tick.getAttribute("transform")).toBe("rotate(288 18 18)");
    const range = element.querySelector("[data-slot='circular-progress-range']")!;
    const offset = range.getAttribute("stroke-dashoffset");
    rerender(ring(81));
    expect(range.getAttribute("stroke-dashoffset")).not.toBe(offset);
    expect(tick.getAttribute("transform")).toBe("rotate(288 18 18)");
  });

  it("sizes its own SVG, so a compact button's glyph rule cannot shrink it", () => {
    const { container } = render(<ProgressRing size="xs" value={40} aria-label="Kontext" />);
    expect(container.querySelector("svg")).toHaveClass("size-5");
  });

  it("formats the announced value", () => {
    render(<ProgressRing aria-label="Kontext" value={33} format={(value) => `${value} %`} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "33 %");
  });
});
