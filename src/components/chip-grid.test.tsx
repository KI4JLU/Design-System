import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChipGrid } from "./chip-grid";
import { Button } from "./button";

// ORACLE: the developer's sketch (10.12.2026) of the samples of a voice: equal columns (five where there is
// room, fewer in a narrow dialog, two at least), row under row, the plus in a column of its own beside the
// first row — never a cell of the grid.
describe("ChipGrid", () => {
  it("puts every chip in a cell of one grid of equal columns, by the width of its container", () => {
    render(
      <ChipGrid>
        {Array.from({ length: 7 }, (_, index) => (
          <Button key={index} variant="chip" size="sm">{`Beispiel ${index + 1}`}</Button>
        ))}
      </ChipGrid>,
    );
    const chips = screen.getAllByRole("button");
    expect(chips).toHaveLength(7);
    const grid = chips[0]!.parentElement!;
    expect(grid).toHaveAttribute("data-slot", "chip-grid-cells");
    expect(grid).toHaveClass("grid", "grid-cols-2", "@sm:grid-cols-3", "@lg:grid-cols-5");
    expect(chips.every((chip) => chip.parentElement === grid)).toBe(true);
    // The columns follow the container, not the window: the element around the cells is the container.
    expect(grid.parentElement).toHaveClass("@container", "flex-1", "min-w-0");
    // Oracle: the Codex review (10.12.2026) — the root takes the width it is given, so a container query
    // in a layout that does not stretch it does not collapse to nothing.
    expect(grid.closest('[data-slot="chip-grid"]')).toHaveClass("w-full");
  });

  it("puts the action in a column of its own after the grid, beside its first row", () => {
    render(
      <ChipGrid action={<Button variant="dashed" size="icon-sm" aria-label="Weiteres Beispiel hinzufügen">+</Button>}>
        <Button variant="chip" size="sm">Beispiel 1</Button>
      </ChipGrid>,
    );
    const add = screen.getByRole("button", { name: "Weiteres Beispiel hinzufügen" });
    const grid = screen.getByRole("button", { name: "Beispiel 1" }).parentElement!;
    expect(grid).not.toContainElement(add);
    const column = add.parentElement!;
    expect(column).toHaveAttribute("data-slot", "chip-grid-action");
    expect(column).toHaveClass("shrink-0");
    // Grid and action side by side, aligned to the top: the action stays beside the first row. The container
    // the columns are measured on is the chips' part beside the action, not the whole (Codex review, 10.12.2026).
    const container = grid.parentElement!;
    expect(container).toHaveClass("@container");
    expect(column.parentElement).toBe(container.parentElement);
    expect(container.parentElement).toHaveClass("flex", "items-start");
  });

  it("has no action column without an action, and passes its own attributes on", () => {
    render(
      <ChipGrid role="group" aria-label="Beispiele von Stimme 1" className="mt-2">
        <Button variant="chip" size="sm">Beispiel 1</Button>
      </ChipGrid>,
    );
    const root = screen.getByRole("group", { name: "Beispiele von Stimme 1" });
    expect(root).toHaveClass("mt-2");
    expect(root.querySelector('[data-slot="chip-grid-action"]')).toBeNull();
  });
});
