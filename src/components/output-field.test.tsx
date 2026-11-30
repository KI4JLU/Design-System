import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OutputField } from "./output-field";

describe("OutputField", () => {
  it("is an <output> status region that reads out its result politely", () => {
    render(<OutputField aria-label="Übersetzung">Guten Tag</OutputField>);
    const output = screen.getByRole("status", { name: "Übersetzung" });
    expect(output.tagName).toBe("OUTPUT");
    expect(output).toHaveAttribute("aria-live", "polite");
    expect(output).toHaveTextContent("Guten Tag");
  });

  it("wears the field look of the Textarea it answers", () => {
    render(<OutputField aria-label="Ergebnis">x</OutputField>);
    const output = screen.getByRole("status");
    expect(output).toHaveClass("rounded-field", "border", "border-outline-variant", "bg-surface-container-lowest");
    expect(output).toHaveClass("min-h-24");
  });

  it("marks itself busy while a result is on its way, and not otherwise", () => {
    const { rerender } = render(
      <OutputField aria-label="Ergebnis" pending>
        …
      </OutputField>,
    );
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    rerender(<OutputField aria-label="Ergebnis">fertig</OutputField>);
    expect(screen.getByRole("status")).not.toHaveAttribute("aria-busy", "true");
  });

  it("names the field it belongs to with htmlFor", () => {
    render(
      <>
        <textarea id="quelle" aria-label="Quelle" />
        <OutputField htmlFor="quelle" aria-label="Ergebnis">
          x
        </OutputField>
      </>,
    );
    expect((screen.getByRole("status") as HTMLOutputElement).htmlFor.toString()).toBe("quelle");
  });

  it("takes the shared field variants: inline has no frame", () => {
    render(
      <OutputField variant="inline" aria-label="Ergebnis">
        x
      </OutputField>,
    );
    const output = screen.getByRole("status");
    expect(output).toHaveClass("border-0", "bg-transparent");
    expect(output).not.toHaveClass("min-h-24");
  });
});
