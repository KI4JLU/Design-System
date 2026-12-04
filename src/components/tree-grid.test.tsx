import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  TreeGrid,
  TreeGridCell,
  TreeGridCellButton,
  TreeGridCollection,
  TreeGridHeaderCell,
  TreeGridHeaderCheckbox,
  TreeGridHeaderRow,
  TreeGridSortButton,
  TreeGridIndent,
  TreeGridRow,
  TreeGridRowCheckbox,
  TreeGridRowCheckboxSpacer,
  TreeGridRowExpansionSpacer,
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
    {
      id: "a",
      label: "Ordnung.pdf",
      kind: "file",
      children: [{ id: "a:x", label: "Verwaltung", kind: "link" }],
    },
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
  if (change.count == null)
    return change.item ? `${change.item.label} ausgewählt.` : "";
  return `${change.count} Einträge ausgewählt.`;
}

function Grid({ defaultExpanded = [] as string[] }) {
  return (
    <TreeGrid
      defaultItems={ITEMS}
      defaultExpandedItems={defaultExpanded}
      multiple
    >
      <TreeGridTable aria-label="Dateien" columns="minmax(0,1fr) 6rem">
        <TreeGridHeaderRow>
          <TreeGridHeaderCell>Name</TreeGridHeaderCell>
          <TreeGridHeaderCell>
            <span className="sr-only">Aktionen</span>
          </TreeGridHeaderCell>
        </TreeGridHeaderRow>
        <TreeGridCollection>
          {(row: Row) => (
            <TreeGridRow
              itemId={row.id}
              className={(state) =>
                state.selected ? "is-selected" : undefined
              }
            >
              <TreeGridCell>
                {row.kind === "link" ? (
                  <TreeGridRowCheckboxSpacer />
                ) : (
                  <TreeGridRowCheckbox aria-label={`${row.label} auswählen`} />
                )}
                <TreeGridIndent>
                  <TreeGridRowExpansionTrigger
                    labels={{
                      expand: `${row.label} aufklappen`,
                      collapse: `${row.label} zuklappen`,
                    }}
                  />
                  <span>{row.label}</span>
                </TreeGridIndent>
              </TreeGridCell>
              <TreeGridCell align="end">
                {row.kind === "link" ? (
                  <TreeGridCellButton asChild>
                    <a href={`#${row.id}`}>Öffnen</a>
                  </TreeGridCellButton>
                ) : (
                  <TreeGridCellButton
                    variant="icon"
                    aria-label={`Aktionen für ${row.label}`}
                  >
                    …
                  </TreeGridCellButton>
                )}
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
    expect(grid.style.getPropertyValue("--tree-grid-columns")).toBe(
      "minmax(0,1fr) 6rem",
    );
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
    await user.click(
      screen.getByRole("checkbox", { name: "Notiz.txt auswählen" }),
    );
    expect(row("Notiz.txt")).toHaveAttribute("aria-selected", "true");
    await waitFor(() =>
      expect(screen.getByText("Notiz.txt ausgewählt.")).toBeInTheDocument(),
    );
  });

  it("applies a className function of the row's state after the library classes", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    await user.click(
      screen.getByRole("checkbox", { name: "Notiz.txt auswählen" }),
    );
    expect(row("Notiz.txt")).toHaveClass("is-selected", "grid");
    expect(row("Ordnung.pdf")).not.toHaveClass("is-selected");
  });

  it("keeps the expansion slot on a leaf so names line up", () => {
    const { container } = render(<Grid />);
    const slots = container.querySelectorAll(
      '[data-slot="tree-grid-expansion-slot"]',
    );
    expect(slots).toHaveLength(2);
    expect(
      row("Notiz.txt").querySelector(
        '[data-slot="tree-grid-expansion-trigger"]',
      ),
    ).toBeNull();
  });

  it("names the expansion trigger for both states", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    const trigger = screen.getByRole("button", {
      name: "Ordnung.pdf aufklappen",
    });
    await user.click(trigger);
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Ordnung.pdf zuklappen" })).toBe(
      trigger,
    );
  });

  it("renders an asChild cell button as its child element with the cell-button props", () => {
    render(<Grid defaultExpanded={["a"]} />);
    const link = screen.getByRole("link", { name: "Öffnen" });
    expect(link).toHaveAttribute("href", "#a:x");
    expect(link).toHaveAttribute("data-slot", "tree-grid-cell-button");
  });

  it("refuses asChild with a fragment instead of dropping the action", () => {
    const err = console.error;
    console.error = () => {};
    try {
      expect(() =>
        render(
          <TreeGrid defaultItems={ITEMS}>
            <TreeGridTable aria-label="x" columns="1fr">
              <TreeGridCollection>
                {(r: Row) => (
                  <TreeGridRow itemId={r.id}>
                    <TreeGridCell>
                      <TreeGridCellButton asChild>
                        <>{r.label}</>
                      </TreeGridCellButton>
                    </TreeGridCell>
                  </TreeGridRow>
                )}
              </TreeGridCollection>
            </TreeGridTable>
          </TreeGrid>,
        ),
      ).toThrow(/asChild/);
    } finally {
      console.error = err;
    }
  });

  it("uses a row checkbox's children instead of the built-in indicator", () => {
    render(
      <TreeGrid defaultItems={ITEMS} multiple>
        <TreeGridTable aria-label="x" columns="1fr">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>
                  <TreeGridRowCheckbox aria-label={`${r.label} auswählen`}>
                    <span data-testid={`ind-${r.id}`} />
                  </TreeGridRowCheckbox>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    const box = screen.getByRole("checkbox", { name: "Notiz.txt auswählen" });
    expect(box.querySelector('[data-testid="ind-b"]')).not.toBeNull();
    expect(box.querySelector("svg")).toBeNull();
  });

  it("gives an asChild div button semantics and Enter activation", async () => {
    const user = userEvent.setup();
    let pressed = 0;
    render(
      <TreeGrid defaultItems={ITEMS}>
        <TreeGridTable aria-label="x" columns="1fr 6rem">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>{r.label}</TreeGridCell>
                <TreeGridCell>
                  <TreeGridCellButton asChild onClick={() => (pressed += 1)}>
                    <div>{`Teilen ${r.label}`}</div>
                  </TreeGridCellButton>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    const action = screen.getByRole("button", { name: "Teilen Notiz.txt" });
    act(() => action.focus());
    await user.keyboard("{Enter}");
    expect(pressed).toBe(1);
  });

  it("applies trigger labels to a custom render element too", () => {
    render(
      <TreeGrid defaultItems={ITEMS}>
        <TreeGridTable aria-label="x" columns="1fr">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>
                  <TreeGridIndent>
                    <TreeGridRowExpansionTrigger
                      render={<button type="button" data-custom="" />}
                      labels={{
                        expand: `${r.label} aufklappen`,
                        collapse: `${r.label} zuklappen`,
                      }}
                    />
                    {r.label}
                  </TreeGridIndent>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    const trigger = screen.getByRole("button", {
      name: "Ordnung.pdf aufklappen",
    });
    expect(trigger).toHaveAttribute("data-custom");
  });

  it("renders a bare trigger without the chevron slot and toggles the row", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <TreeGrid defaultItems={ITEMS}>
        <TreeGridTable aria-label="x" columns="1fr 8rem">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>
                  <TreeGridIndent>
                    <TreeGridRowExpansionSpacer />
                    {r.label}
                  </TreeGridIndent>
                </TreeGridCell>
                <TreeGridCell>
                  <TreeGridRowExpansionTrigger
                    bare
                    labels={{
                      expand: `${r.label} Themen zeigen`,
                      collapse: `${r.label} Themen ausblenden`,
                    }}
                  >
                    Themen
                  </TreeGridRowExpansionTrigger>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    const chip = screen.getByRole("button", {
      name: "Ordnung.pdf Themen zeigen",
    });
    expect(chip.parentElement?.getAttribute("data-slot")).not.toBe(
      "tree-grid-expansion-slot",
    );
    expect(screen.queryByRole("button", { name: /Notiz\.txt/ })).toBeNull();
    await user.click(chip);
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-expanded", "true");
    expect(chip).toHaveAttribute("data-expanded");
    // One spacer per visible row: the two files and the opened Thema row.
    expect(
      container.querySelectorAll('[data-slot="tree-grid-expansion-slot"]'),
    ).toHaveLength(3);
  });

  // Oracle: the decision that every cell chip looks alike — a chip that fans
  // out rows and a chip that opens a menu share one shape and one chevron.
  it("shapes an expansion chip and a button chip alike", async () => {
    const user = userEvent.setup();
    render(
      <TreeGrid defaultItems={ITEMS}>
        <TreeGridTable aria-label="x" columns="1fr 8rem 8rem">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>
                  <TreeGridIndent>
                    <TreeGridRowExpansionSpacer />
                    {r.label}
                  </TreeGridIndent>
                </TreeGridCell>
                <TreeGridCell>
                  <TreeGridRowExpansionTrigger
                    variant="chip"
                    labels={{
                      expand: `${r.label} aufklappen`,
                      collapse: `${r.label} zuklappen`,
                    }}
                  >
                    Themen
                  </TreeGridRowExpansionTrigger>
                </TreeGridCell>
                <TreeGridCell>
                  <TreeGridCellButton
                    variant="chip"
                    aria-label={`${r.label} Menü`}
                  >
                    Menü
                  </TreeGridCellButton>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    const expand = screen.getByRole("button", {
      name: "Ordnung.pdf aufklappen",
    });
    const menu = screen.getByRole("button", { name: "Ordnung.pdf Menü" });
    const shape = (el: HTMLElement) =>
      ["rounded-full", "h-7", "bg-surface-container-low"].filter((c) =>
        el.classList.contains(c),
      );
    expect(shape(expand)).toEqual([
      "rounded-full",
      "h-7",
      "bg-surface-container-low",
    ]);
    expect(shape(menu)).toEqual(shape(expand));
    for (const el of [expand, menu])
      expect(
        el.querySelector('[data-slot="tree-grid-chip-chevron"]'),
      ).not.toBeNull();
    expect(expand.parentElement?.getAttribute("data-slot")).not.toBe(
      "tree-grid-expansion-slot",
    );
    await user.click(expand);
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-expanded", "true");
  });

  it("lets cell-mode arrows reach a bare trigger in another cell", async () => {
    const user = userEvent.setup();
    render(
      <TreeGrid defaultItems={ITEMS} defaultExpandedItems={["a"]}>
        <TreeGridTable aria-label="x" columns="1fr 8rem">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>{r.label}</TreeGridCell>
                <TreeGridCell>
                  <TreeGridRowExpansionTrigger
                    bare
                    labels={{
                      expand: `${r.label} Themen zeigen`,
                      collapse: `${r.label} Themen ausblenden`,
                    }}
                  >
                    Themen
                  </TreeGridRowExpansionTrigger>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    const chip = screen.getByRole("button", {
      name: "Ordnung.pdf Themen ausblenden",
    });
    act(() => row("Ordnung.pdf").focus());
    for (let i = 0; i < 4 && document.activeElement !== chip; i += 1)
      await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(chip);
    await user.keyboard("{Enter}");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the render element's own text when the trigger has no children", () => {
    render(
      <TreeGrid defaultItems={ITEMS}>
        <TreeGridTable aria-label="x" columns="1fr">
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id}>
                <TreeGridCell>
                  <TreeGridRowExpansionTrigger
                    bare
                    render={<button type="button">Themen</button>}
                    labels={{
                      expand: `${r.label} zeigen`,
                      collapse: `${r.label} ausblenden`,
                    }}
                  />
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>,
    );
    expect(
      screen.getByRole("button", { name: "Ordnung.pdf zeigen" }),
    ).toHaveTextContent("Themen");
  });
});

/* Select-all and sorting are consumer-controlled: the oracles are the ARIA
 * states (`aria-checked`, `aria-sort`, `aria-selected`) and the order of rows. */
function ControlledGrid({ disabled = false }: { disabled?: boolean }) {
  const [selected, setSelected] = React.useState<string[]>([]);
  const [sort, setSort] = React.useState<"ascending" | "descending">(
    "ascending",
  );
  const sign = sort === "ascending" ? 1 : -1;
  const items = React.useMemo(
    () =>
      createTreeGridItems<Row>(
        [
          { id: "a", label: "Ordnung.pdf", kind: "file" },
          { id: "b", label: "Notiz.txt", kind: "file" },
        ].sort((x, y) => sign * x.label.localeCompare(y.label)) as Row[],
        { getId: (r) => r.id, getLabel: (r) => r.label },
      ),
    [sign],
  );
  const all = selected.length === 2;
  return (
    <TreeGrid
      items={items}
      multiple
      disabled={disabled}
      selectedItems={selected}
      onSelectedItemsChange={(ids) => setSelected([...(ids ?? [])].map(String))}
    >
      <TreeGridTable aria-label="Dateien" columns="minmax(0,1fr) 6rem">
        <TreeGridHeaderRow>
          <TreeGridHeaderCell sort={sort}>
            <TreeGridHeaderCheckbox
              aria-label="Alle auswählen"
              checked={all ? true : selected.length ? "indeterminate" : false}
              onCheckedChange={(on) => setSelected(on ? ["a", "b"] : [])}
            />
            <TreeGridSortButton
              direction={sort}
              onClick={() =>
                setSort((d) => (d === "ascending" ? "descending" : "ascending"))
              }
            >
              Name
            </TreeGridSortButton>
          </TreeGridHeaderCell>
          <TreeGridHeaderCell>Größe</TreeGridHeaderCell>
        </TreeGridHeaderRow>
        <TreeGridCollection>
          {(r: Row) => (
            <TreeGridRow itemId={r.id}>
              <TreeGridCell>
                <TreeGridRowCheckbox aria-label={`${r.label} auswählen`} />
                <span>{r.label}</span>
              </TreeGridCell>
              <TreeGridCell />
            </TreeGridRow>
          )}
        </TreeGridCollection>
      </TreeGridTable>
    </TreeGrid>
  );
}

describe("TreeGrid header checkbox and sorting", () => {
  it("selects every row, shows mixed for some, and clears again", async () => {
    const user = userEvent.setup();
    render(<ControlledGrid />);
    const box = screen.getByRole("checkbox", { name: "Alle auswählen" });
    expect(box).toHaveAttribute("aria-checked", "false");
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "true");
    expect(row("Notiz.txt")).toHaveAttribute("aria-selected", "true");
    await user.click(
      screen.getByRole("checkbox", { name: "Notiz.txt auswählen" }),
    );
    expect(box).toHaveAttribute("aria-checked", "mixed");
    // A press on a mixed box selects all, like a native one.
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "false");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "false");
  });

  it("marks the sorted column with aria-sort and reorders on press", async () => {
    const user = userEvent.setup();
    render(<ControlledGrid />);
    const header = screen.getByRole("columnheader", { name: /Name/ });
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(
      screen.getByRole("columnheader", { name: "Größe" }),
    ).not.toHaveAttribute("aria-sort");
    const names = () =>
      screen
        .getAllByRole("row")
        .slice(1)
        .map((r) => r.textContent);
    expect(names()).toEqual(["Notiz.txt", "Ordnung.pdf"]);
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["Ordnung.pdf", "Notiz.txt"]);
  });

  it("disables the header controls with the grid", async () => {
    const user = userEvent.setup();
    render(<ControlledGrid disabled />);
    const box = screen.getByRole("checkbox", { name: "Alle auswählen" });
    expect(box).toBeDisabled();
    expect(screen.getByRole("button", { name: "Name" })).toBeDisabled();
    box.focus();
    await user.keyboard(" ");
    expect(box).toHaveAttribute("aria-checked", "false");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "false");
  });

  it("calls onCheckedChange with the next state only", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(
      <TreeGridHeaderCheckbox
        aria-label="Alle"
        checked="indeterminate"
        onCheckedChange={spy}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Alle" }));
    expect(spy).toHaveBeenCalledExactlyOnceWith(true);
  });
});

describe("TreeGridRow selectOnClick", () => {
  function ClickGrid({ selectOnClick }: { selectOnClick: boolean }) {
    const items = createTreeGridItems<Row>(
      [{ id: "a", label: "Ordnung.pdf", kind: "file" }],
      {
        getId: (r) => r.id,
        getLabel: (r) => r.label,
      },
    );
    return (
      <TreeGrid defaultItems={items} multiple>
        <TreeGridTable aria-label="Dateien" columns="minmax(0,1fr)">
          <TreeGridHeaderRow>
            <TreeGridHeaderCell>Name</TreeGridHeaderCell>
          </TreeGridHeaderRow>
          <TreeGridCollection>
            {(r: Row) => (
              <TreeGridRow itemId={r.id} selectOnClick={selectOnClick}>
                <TreeGridCell>
                  <TreeGridRowCheckbox aria-label={`${r.label} auswählen`} />
                  <span>{r.label}</span>
                </TreeGridCell>
              </TreeGridRow>
            )}
          </TreeGridCollection>
        </TreeGridTable>
      </TreeGrid>
    );
  }

  it("selects on a click by default", async () => {
    const user = userEvent.setup();
    render(<ClickGrid selectOnClick />);
    await user.click(screen.getByText("Ordnung.pdf"));
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "true");
  });

  it("leaves a plain click unselected with selectOnClick={false}, but Space and the checkbox still select", async () => {
    const user = userEvent.setup();
    render(<ClickGrid selectOnClick={false} />);
    await user.click(screen.getByText("Ordnung.pdf"));
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "false");
    act(() => row("Ordnung.pdf").focus());
    await user.keyboard(" ");
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "true");
    await user.click(
      screen.getByRole("checkbox", { name: "Ordnung.pdf auswählen" }),
    );
    expect(row("Ordnung.pdf")).toHaveAttribute("aria-selected", "false");
  });

  // Oracle: the DOM the merge selectors rely on — selected rows are adjacent
  // siblings carrying data-selected, and the selectors match exactly the
  // touching edges (first row: bottom only, second: top only).
  it("joins adjacent selected rows into one block", async () => {
    const user = userEvent.setup();
    render(<Grid />);
    await user.click(screen.getByRole("checkbox", { name: "Ordnung.pdf auswählen" }));
    await user.click(screen.getByRole("checkbox", { name: "Notiz.txt auswählen" }));
    const first = row("Ordnung.pdf");
    const second = row("Notiz.txt");
    expect(first.nextElementSibling).toBe(second);
    expect(first.matches("[data-selected]:has(+[data-selected])")).toBe(true);
    expect(second.matches("[data-selected]:has(+[data-selected])")).toBe(false);
    expect(second.matches("[data-selected]+[data-selected]")).toBe(true);
    expect(first.matches("[data-selected]+[data-selected]")).toBe(false);
    expect(first.className).toContain("[&[data-selected]:has(+[data-selected])]:rounded-b-none");
    expect(first.className).toContain("[[data-selected]+&[data-selected]]:rounded-t-none");
  });
});
