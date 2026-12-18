import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ColorSwatch, SpeakerDot } from "./color-swatch";

/**
 * Oracle: the developer's screenshot of ki-chat's speaker dot (3.12.2026) — a round dot in the speaker's
 * colour fading to a lighter one at its bottom right, with a ring in the surface colour and a soft
 * shadow; and the component's header comment (decorative unless named).
 */
describe("ColorSwatch", () => {
  it("is a round dot in the given colour, fading towards the bottom right", () => {
    const { container } = render(<ColorSwatch color="var(--color-category-3)" />);
    const dot = container.querySelector<HTMLElement>("[data-slot=color-swatch]")!;
    expect(dot).toHaveClass("rounded-full", "size-9");
    expect(dot.style.backgroundImage).toContain("linear-gradient(135deg");
    // Oracle: the DS dims its category colours toward this very token; a literal white would bypass the dark palette.
    expect(dot.style.backgroundImage).toContain("var(--color-surface-container-lowest)");
    expect(dot.style.backgroundImage).not.toMatch(/\bwhite\b/);
    expect(dot.style.backgroundImage).toContain("var(--color-category-3)");
  });

  it("is raised by default, with a ring and a soft shadow, and flat when asked", () => {
    const { container, rerender } = render(<ColorSwatch color="red" />);
    const dot = () => container.querySelector<HTMLElement>("[data-slot=color-swatch]")!;
    expect(dot()).toHaveClass("ring-2", "shadow-card-hover");
    rerender(<ColorSwatch color="red" raised={false} />);
    expect(dot()).not.toHaveClass("ring-2");
    expect(dot()).not.toHaveClass("shadow-card-hover");
  });

  it("has three sizes", () => {
    const { container, rerender } = render(<ColorSwatch color="red" size="sm" />);
    const dot = () => container.querySelector<HTMLElement>("[data-slot=color-swatch]")!;
    expect(dot()).toHaveClass("size-7");
    rerender(<ColorSwatch color="red" size="lg" />);
    expect(dot()).toHaveClass("size-12");
  });

  it("is hidden from assistive technology, unless it is named", () => {
    const { container, rerender } = render(<ColorSwatch color="red" />);
    expect(container.querySelector("[data-slot=color-swatch]")).toHaveAttribute("aria-hidden", "true");
    rerender(<ColorSwatch color="red" aria-label="Frau Becker" />);
    expect(screen.getByRole("img", { name: "Frau Becker" })).toBeInTheDocument();
  });
  it("keeps SpeakerDot, its name before 0.124.0, as the same component", () => {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- tests the deprecated alias
    expect(SpeakerDot).toBe(ColorSwatch);
  });
});
