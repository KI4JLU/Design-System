import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SelectionActionBar } from "./selection-action-bar";

describe("SelectionActionBar", () => {
  it("renders nothing while nothing is selected", () => {
    const { container } = render(<SelectionActionBar count={0} countLabel="0 ausgewählt" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("is a named toolbar with a live count, the actions and a clear button", () => {
    const onClear = vi.fn();
    render(
      <SelectionActionBar count={2} countLabel="2 ausgewählt" aria-label="Auswahl" onClear={onClear} clearLabel="Auswahl aufheben">
        <button type="button">Löschen</button>
      </SelectionActionBar>,
    );
    const bar = screen.getByRole("toolbar", { name: "Auswahl" });
    expect(bar).toHaveAttribute("data-slot", "selection-action-bar");
    expect(screen.getByText("2 ausgewählt")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: "Löschen" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Auswahl aufheben" }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});
