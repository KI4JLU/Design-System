import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LabeledSeparator } from "./separator";

describe("LabeledSeparator", () => {
  it("puts its content between two decorative rules", () => {
    render(<LabeledSeparator data-testid="row"><button type="button">Öffnen</button></LabeledSeparator>);
    const row = screen.getByTestId("row");
    expect(row).toHaveAttribute("data-slot", "labeled-separator");
    const [before, label, after] = Array.from(row.children);
    expect(before).toHaveAttribute("aria-hidden", "true");
    expect(after).toHaveAttribute("aria-hidden", "true");
    expect(label).toContainElement(screen.getByRole("button", { name: "Öffnen" }));
  });
});
