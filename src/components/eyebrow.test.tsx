import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Eyebrow } from "./eyebrow";

describe("Eyebrow", () => {
  it("is a span in small capitals, in the text colour", () => {
    render(<Eyebrow>Vorschau</Eyebrow>);
    const label = screen.getByText("Vorschau");
    expect(label.tagName).toBe("SPAN");
    expect(label).toHaveClass("text-xs", "font-semibold", "uppercase", "tracking-wider", "text-on-surface");
  });

  it("puts its look on a heading with asChild, without the heading's margin", () => {
    render(
      <Eyebrow asChild tone="muted">
        <h3>Meine Vorlagen</h3>
      </Eyebrow>,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Meine Vorlagen" });
    expect(heading).toHaveClass("m-0", "uppercase", "text-on-surface-variant");
    expect(heading).toHaveAttribute("data-slot", "eyebrow");
  });
});
