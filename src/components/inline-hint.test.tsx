import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Star } from "lucide-react";
import { InlineHint } from "./inline-hint";

describe("InlineHint", () => {
  it("is a muted line with a decorative info icon, no box and no live region", () => {
    render(<InlineHint data-testid="hint">Dateien aus dem Chat erscheinen hier auch.</InlineHint>);
    const hint = screen.getByTestId("hint");
    expect(hint.tagName).toBe("P");
    expect(hint).toHaveAttribute("data-slot", "inline-hint");
    expect(hint).toHaveClass("text-sm", "text-on-surface-variant");
    expect(hint.className).not.toMatch(/(^|\s)(border|bg-|rounded)/);
    expect(hint).not.toHaveAttribute("role");
    const icon = hint.querySelector("svg")!;
    expect(icon).toHaveClass("lucide-info");
    expect(icon.parentElement).toHaveAttribute("aria-hidden", "true");
    expect(hint).toHaveTextContent("Dateien aus dem Chat erscheinen hier auch.");
  });

  it("takes another icon, or none", () => {
    const { rerender } = render(<InlineHint data-testid="hint" icon={<Star />}>Text</InlineHint>);
    expect(screen.getByTestId("hint").querySelector("svg")).toHaveClass("lucide-star");
    rerender(<InlineHint data-testid="hint" icon={null}>Text</InlineHint>);
    expect(screen.getByTestId("hint").querySelector("svg")).toBeNull();
  });
});
