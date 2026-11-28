import { describe, it, expect } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  TreeGrid,
  TreeGridCell,
  TreeGridCellButton,
  TreeGridCollection,
  TreeGridHeaderCell,
  TreeGridHeaderRow,
  TreeGridIndent,
  TreeGridRow,
  TreeGridRowCheckbox,
  TreeGridRowCheckboxSpacer,
  TreeGridRowExpansionTrigger,
  TreeGridStatus,
  TreeGridTable,
  type TreeGridStatusState,
} from "./tree-grid";
import { createTreeGridItems } from "./tree-grid-items";

/* ---------------------------------------------------------------------------
 * The DS wrapper around the vendored Base UI TreeGrid. Base UI's own suite
 * (project `vendor`) covers the primitive; these tests pin what the wrapper
 * adds or relies on: the column template, sub-rows that can't be selected,
 * German labels and announcements, the leaf's expansion slot, and `className`
 * as a function of state.
 *
 * ORACLES: ARIA attributes (`aria-level`, `aria-expanded`, `aria-selected`,
 * `aria-multiselectable`), the status region's text, the inline CSS variable.
 * ------------------------------------------------------------------------- */

interface Row {
  id: string;
  label: string;
  kind: "file" | "link";
  children?: Row[];
}

const ITEMS = createTreeGridItems<Row>(
  [
    { id: "a", label: "Ordnung.pdf", kind: "file", children: [{ id: "a:x", label: "Verwaltung", kind: "link" }] },
    { id: "b", label: "Notiz.txt", kind: "file" },
  ],
  {
    getId: (r) => r.id,
    getLabel: (r) => r.label,
    getChildren: (r) => r.children,
    isSelectionDisabled: (r) => r.kind === "link",
  },
);

function status({ change }: TreeGridStatusState) {
  if (change?.type !== "selection") return "";
  if (change.count == null) return change.item ? `${change.item.label} ausgewählt.` : "";
  return `${change.count} Einträge ausgewählt.`;
}

function Grid({ defaultExpanded = [] as string[] }) {
  return (
    <TreeGrid defaultItems={ITEMS} defaultExpandedItems={defaultExpanded} multiple>
      <TreeGridTable aria-label="Dateien" columns="minmax(0,1fr) 6rem">
        <TreeGridHeaderRow>
          <TreeGridHeaderCell>Name</TreeGridHeaderCell>
          <TreeGridHeaderCell>
            <span className="sr-only">Aktionen</span>
          </TreeGridHeaderCell>
        </TreeGridHeaderRow>
        <TreeGridCollection>
          {(row: Row) => (
            <TreeGridRow itemId={row.id} className={(state) => (state.selected ? "is-selected" : undefined)}>
              <TreeGridCell>
                {row.kind === "link" ? <TreeGridRowCheckboxSpacer /> : <TreeGridRowCheckbox aria-label={`${row.label} auswählen`} />}
                <TreeGridIndent>
                  <TreeGridRowExpansionTrigger />
                  <span>{row.label}</span>
                </TreeGridIndent>
              </TreeGridCell>
              <TreeGridCell align="end">
                <TreeGridCellButton variant="icon" aria-label={`Aktionen für ${row.label}`}>
                  …
                </TreeGridCellButton>
              </TreeGridCell>
            </TreeGridRow>
          )}
        </TreeGridCollection>
      </TreeGridTable>
      <TreeGridStatus>{status}</TreeGridStatus>
    </TreeGrid>
  );
}

const row = (name: string) => screen.getByRole("row", { name });

describe("TreeGrid", () => {
  it("renders a multi-select treegrid with the column template on the table", () => {
    render(<Grid />);
    const grid = screen.getByRole("treegrid", { name: "Dateien" });
    expect(grid).toHaveAttribute("aria-multiselectable", "true");
    expect(grid).toHaveAttribute("data-slot", "tree-grid");
    expect(grid.style.getPropertyValue("--tree-grid-columns")).toBe("minmax(0,1fr) 6rem");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-level", "1");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-expanded", "false");
  });

  it("expands a row with ArrowRight and shows its sub-row one level down", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    act(() => row("Ordnung.pdf").focus());
    await user.keyboard("{ArrowRight}");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-expanded", "true");
    expect(row("Verwaltung")).toHaveAttribute("aria-level", "2");
  });

  it("keeps a sub-row out of selection when its item has selection disabled", async () => {
    const user = userEvent.setup();
    render(<Grid defaultExpanded={["a"]} />);
    const sub = row("Verwaltung");
    expect(sub).not.toHaveAttribute("aria-selected");
    act(() => sub.focus());
    await user.keyboard(" ");
    expect(sub).not.toHaveAttribute("aria-selected");
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
  });

  it("names row checkboxes and announces selection in German", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    await user.click(screen.getByRole("checkbox", { name: "Notiz.txt auswählen" }));
    expect(row("Notiz.txt")).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(screen.getByText("Notiz.txt ausgewählt.")).toBeInTheDocument());
  });

  it("applies a className function of the row's state after the library classes", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    await user.click(screen.getByRole("checkbox", { name: "Notiz.txt auswählen" }));
    expect(row("Notiz.txt")).toHaveClass("is-selected", "grid");
    expect(row("Ordnung.pdf")).not.toHaveClass("is-selected");
  });

  it("keeps the expansion slot on a leaf so names line up", () => {
    const { container } = render(<Grid />);
    const slots = container.querySelectorAll('[data-slot="tree-grid-expansion-slot"]');
    expect(slots).toHaveLength(2);
    expect(row("Notiz.txt").querySelector('[data-slot="tree-grid-expansion-trigger"]')).toBeNull();
  });
});
