import * as React from "react";
import { Check, ChevronRight, Minus } from "lucide-react";
import { TreeGrid as TreeGridPrimitive } from "../vendor/base-ui/tree-grid";
import { cn } from "../lib/utils";

/**
 * A hierarchical table that follows the W3C treegrid pattern
 * (https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/): rows nest and expand,
 * every row holds cells, and the keyboard works in two modes. In row mode the
 * arrows move between rows, Right expands and Left collapses or goes to the
 * parent; Right on an expanded row (or on a leaf) enters the cells, Escape goes
 * back to the row. The table is one Tab stop; Space selects, Shift+arrows
 * select a range.
 *
 * Built on Base UI's `TreeGrid`, which Base UI has not released yet: the
 * component is vendored in `src/vendor/base-ui` (see its README) until it is.
 *
 * Usage:
 * - Columns are one CSS grid template for the header and every row, set once
 *   on `TreeGridTable` (`columns="minmax(0,1fr) 8rem 6rem"`).
 * - Hierarchy goes into one cell through `TreeGridIndent` (indents by level)
 *   with a `TreeGridRowExpansionTrigger` in it. A row whose detail rows open
 *   from another control (a chip in another column) uses a `bare` trigger
 *   there and `TreeGridRowExpansionSpacer` in the hierarchy cell.
 * - Items that show data but can't be selected (e.g. sub-rows with status)
 *   come from `createTreeGridItems(data, { isSelectionDisabled })`.
 * - Base UI's built-in texts are English: give `TreeGridRowCheckbox` an
 *   `aria-label`, `TreeGridRowExpansionTrigger` its `labels` and
 *   `TreeGridStatus` a message function.
 * - Don't put a grid with row checkboxes inside `Field.Item` or a
 *   `CheckboxGroup` (see the vendor README); `Field.Root` is fine.
 */
function TreeGrid<TItem = TreeGridPrimitive.DefaultItem, Multiple extends boolean | "opt-in" | undefined = false>(
  props: TreeGridPrimitive.Root.Props<TItem, Multiple>,
) {
  return <TreeGridPrimitive.Root {...props} />;
}

/** Imperative actions on the tree (`actionsRef`), e.g. `applyTransaction((t) => t.remove(id))`. */
export type TreeGridActions<TItem = TreeGridPrimitive.DefaultItem> = TreeGridPrimitive.Root.Actions<TItem>;

/** What `TreeGridStatus` gets to build its message from. */
export type TreeGridStatusState = TreeGridPrimitive.Status.State;

/**
 * `asChild` hands the part's behaviour to its one child element, as on the
 * Radix-based components. It replaces Base UI's `render`, so the two can't be
 * combined.
 */
type AsChild<P> =
  | (Omit<P, "children"> & { asChild?: false; children?: React.ReactNode })
  | (Omit<P, "children" | "render"> & { asChild: true; children: React.ReactElement; render?: never });

/**
 * Base UI accepts `className` as a string or as a function of the part's
 * state; the library's classes go first either way.
 */
type StateClassName<S> = string | ((state: S) => string | undefined) | undefined;

function withBase<S>(base: string, className: StateClassName<S>): StateClassName<S> {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className);
}

function renderAsChild(asChild: boolean | undefined, children: React.ReactNode, nativeButton: boolean | undefined) {
  if (!asChild) return { children, nativeButton };
  // A fragment can't take the part's props and ref, so the action would vanish.
  if (!React.isValidElement(children) || children.type === React.Fragment) {
    throw new Error("TreeGrid: `asChild` needs exactly one child element (not a fragment).");
  }
  // Base UI adds `role="button"` and Enter/Space handling only when it isn't told the element
  // activates natively. `<button>` and `<a>` do (a link keeps its link role); any other
  // intrinsic child (`<div>`, `<span>`) doesn't. A custom component can't be inspected: pass
  // `nativeButton` for it.
  const inferred =
    typeof children.type === "string" ? children.type === "button" || children.type === "a" : undefined;
  return { render: children as React.ReactElement, nativeButton: nativeButton ?? inferred };
}

type TableProps = React.ComponentProps<typeof TreeGridPrimitive.Table>;

export interface TreeGridTableProps extends Omit<TableProps, "style"> {
  /**
   * CSS grid template shared by the header row and every row, e.g.
   * `"minmax(0,1fr) 10rem 6rem"`. Each row is its own grid, so use tracks whose
   * size doesn't depend on content (`fr`, fixed lengths, `minmax(0,…)`); `auto`
   * or `max-content` would size every row differently from the header.
   */
  columns: string;
  style?: React.CSSProperties;
}

function TreeGridTable({ columns, className, style, ...props }: TreeGridTableProps) {
  return (
    <TreeGridPrimitive.Table
      data-slot="tree-grid"
      className={withBase(
        cn(
          "rounded-2xl border border-outline-variant bg-surface-container-lowest p-1 text-sm text-on-surface",
        ),
        className,
      )}
      style={{ ...style, "--tree-grid-columns": columns } as React.CSSProperties}
      {...props}
    />
  );
}

function TreeGridHeaderRow({ className, ...props }: React.ComponentProps<typeof TreeGridPrimitive.HeaderRow>) {
  return (
    <TreeGridPrimitive.HeaderRow
      data-slot="tree-grid-header-row"
      className={withBase(
        cn(
          "grid grid-cols-(--tree-grid-columns) h-9 items-center border-b border-outline-variant px-2 text-xs font-medium text-on-surface-variant",
        ),
        className,
      )}
      {...props}
    />
  );
}

export interface TreeGridHeaderCellProps extends React.ComponentProps<typeof TreeGridPrimitive.HeaderCell> {
  /** Text alignment; numbers read best right-aligned. Default `"start"`. */
  align?: "start" | "end";
}

function TreeGridHeaderCell({ align = "start", className, ...props }: TreeGridHeaderCellProps) {
  return (
    <TreeGridPrimitive.HeaderCell
      data-slot="tree-grid-header-cell"
      className={withBase(cn("min-w-0 truncate", align === "end" && "text-end"), className)}
      {...props}
    />
  );
}

const TreeGridCollection = TreeGridPrimitive.Collection;

function TreeGridRow({ className, ...props }: React.ComponentProps<typeof TreeGridPrimitive.Row>) {
  return (
    <TreeGridPrimitive.Row
      data-slot="tree-grid-row"
      className={withBase(
        cn(
          "grid grid-cols-(--tree-grid-columns) min-h-12 items-center rounded-[10px] px-2 outline-none select-none",
          "hover:bg-surface-container-low data-selected:bg-primary/10",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
        ),
        className,
      )}
      {...props}
    />
  );
}

export interface TreeGridCellProps extends React.ComponentProps<typeof TreeGridPrimitive.Cell> {
  /** Text alignment; numbers read best right-aligned. Default `"start"`. */
  align?: "start" | "end";
  /** Secondary data (dates, sizes) in the quieter text colour with tabular figures. */
  muted?: boolean;
}

function TreeGridCell({ align = "start", muted = false, className, ...props }: TreeGridCellProps) {
  return (
    <TreeGridPrimitive.Cell
      data-slot="tree-grid-cell"
      className={withBase(
        cn(
          "flex min-w-0 items-center gap-2 rounded-md py-1 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
          align === "end" && "justify-end text-end",
          muted && "text-[13px] tabular-nums text-on-surface-variant",
        ),
        className,
      )}
      {...props}
    />
  );
}

/**
 * The hierarchy inside a cell: indents by the row's level and lines up leaves
 * with expandable siblings. Put a `TreeGridRowExpansionTrigger` first in it.
 */
function TreeGridIndent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tree-grid-indent"
      className={cn("flex min-w-0 flex-1 items-center gap-2 ps-[calc(1.5rem*(var(--tree-item-level)-1))]", className)}
      {...props}
    />
  );
}

/**
 * Expands and collapses the row. A leaf renders no trigger; its slot keeps the
 * width so names line up.
 */
export interface TreeGridRowExpansionTriggerProps
  extends React.ComponentProps<typeof TreeGridPrimitive.RowExpansionTrigger> {
  /**
   * Accessible names for both states, e.g. `{ expand: "Ordnung.pdf aufklappen",
   * collapse: "Ordnung.pdf zuklappen" }`. Base UI's default is English
   * ("Expand …" / "Collapse …"). The row itself announces expanded/collapsed.
   */
  labels?: { expand: string; collapse: string };
  /**
   * Renders the trigger without the chevron slot and the built-in styling, so
   * it can take another shape in any cell (e.g. a chip that fans out detail
   * rows). Style it through `className` (`data-expanded` is set while open)
   * and give it `children`. A leaf renders nothing either way.
   */
  bare?: boolean;
}

function TreeGridRowExpansionTrigger({ className, children, labels, render, bare = false, ...props }: TreeGridRowExpansionTriggerProps) {
  const custom = labels !== undefined || bare;
  const trigger = (
    <TreeGridPrimitive.RowExpansionTrigger
      data-slot="tree-grid-expansion-trigger"
      className={
        bare
          ? className
          : withBase(
              cn(
                "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high",
                "[&_svg]:transition-transform data-expanded:[&_svg]:rotate-90 motion-reduce:[&_svg]:transition-none",
              ),
              className,
            )
      }
      render={
        custom
          ? (renderProps, state) => {
              const own: Record<string, unknown> = { ...renderProps };
              if (labels) own["aria-label"] = state.expanded ? labels.collapse : labels.expand;
              // No children of the trigger's own: keep the render element's (its visible text).
              if (own.children == null) delete own.children;
              const element = React.isValidElement(render) ? render : <button type="button" />;
              if (!bare) {
                if (typeof render === "function") return render(own as typeof renderProps, state);
                return React.cloneElement(element, own);
              }
              // A bare trigger usually sits in another cell (a chip). Registered as a cell
              // control, cell-mode arrows and Tab reach it; the grid owns its tabIndex.
              delete own.tabIndex;
              return (
                <TreeGridPrimitive.CellControl
                  {...own}
                  render={
                    typeof render === "function"
                      ? (controlProps: typeof renderProps) => render(controlProps, state)
                      : element
                  }
                />
              );
            }
          : render
      }
      {...props}
    >
      {children ?? (bare ? null : <ChevronRight aria-hidden="true" className="size-4" />)}
    </TreeGridPrimitive.RowExpansionTrigger>
  );
  if (bare) return trigger;
  return (
    <span data-slot="tree-grid-expansion-slot" className="inline-flex w-6 shrink-0">
      {trigger}
    </span>
  );
}

/** Keeps the expansion column in a row whose trigger sits elsewhere (e.g. a bare trigger in another cell). */
function TreeGridRowExpansionSpacer() {
  return <span data-slot="tree-grid-expansion-slot" aria-hidden="true" className="inline-flex w-6 shrink-0" />;
}

/**
 * Selects the row. Base UI's default name is English ("Select …"): pass
 * `aria-label`. `children` replaces the built-in check / minus indicator.
 */
function TreeGridRowCheckbox({ className, children, ...props }: React.ComponentProps<typeof TreeGridPrimitive.RowCheckbox>) {
  return (
    <TreeGridPrimitive.RowCheckbox
      data-slot="tree-grid-row-checkbox"
      className={withBase(
        cn(
          "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-outline bg-surface-container-lowest outline-none",
          "focus-visible:ring-2 focus-visible:ring-focus-ring",
          "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
          "data-disabled:cursor-not-allowed data-disabled:opacity-60",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <TreeGridPrimitive.RowCheckboxIndicator keepMounted className="group text-on-primary">
          <Check aria-hidden="true" className="hidden size-3 group-data-checked:block" strokeWidth={3} />
          <Minus aria-hidden="true" className="hidden size-3 group-data-indeterminate:block" strokeWidth={3} />
        </TreeGridPrimitive.RowCheckboxIndicator>
      )}
    </TreeGridPrimitive.RowCheckbox>
  );
}

/** Keeps the checkbox column when a row has no checkbox (e.g. a sub-row that can't be selected). */
function TreeGridRowCheckboxSpacer() {
  return <span data-slot="tree-grid-row-checkbox-spacer" aria-hidden="true" className="w-[18px] shrink-0" />;
}

export type TreeGridCellButtonProps = AsChild<React.ComponentProps<typeof TreeGridPrimitive.CellButton>> & {
  /** `ghost`: a quiet text action. `primary`: the action the row asks for (e.g. retry). `icon`: icon-only, needs `aria-label`. */
  variant?: "ghost" | "primary" | "icon";
};

/**
 * A button inside a cell; the keyboard reaches it in cell mode. With `asChild`,
 * a `<button>` or `<a>` child keeps its own semantics; any other element
 * (`<div>`, `<span>`) gets button semantics and Enter/Space. For a custom
 * component, set `nativeButton` to whether it renders a `<button>`.
 */
function TreeGridCellButton({ variant = "ghost", asChild, children, className, nativeButton, ...props }: TreeGridCellButtonProps) {
  return (
    <TreeGridPrimitive.CellButton
      data-slot="tree-grid-cell-button"
      className={withBase(
        cn(
          "inline-flex items-center justify-center rounded-md text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
          variant === "ghost" && "px-2 py-1 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
          variant === "primary" && "px-2 py-1 text-primary hover:bg-primary/10",
          variant === "icon" && "size-7 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface [&_svg]:size-4",
        ),
        className,
      )}
      {...props}
      {...renderAsChild(asChild, children, nativeButton)}
    />
  );
}

/**
 * Announces selection changes politely (screen readers don't announce them
 * reliably in a tree). Base UI's message is English: pass a function as
 * `children` that builds it from `state.change`.
 */
function TreeGridStatus({ className, ...props }: React.ComponentProps<typeof TreeGridPrimitive.Status>) {
  return <TreeGridPrimitive.Status data-slot="tree-grid-status" className={withBase(cn("sr-only"), className)} {...props} />;
}

export {
  TreeGrid,
  TreeGridTable,
  TreeGridHeaderRow,
  TreeGridHeaderCell,
  TreeGridCollection,
  TreeGridRow,
  TreeGridCell,
  TreeGridIndent,
  TreeGridRowExpansionTrigger,
  TreeGridRowExpansionSpacer,
  TreeGridRowCheckbox,
  TreeGridRowCheckboxSpacer,
  TreeGridCellButton,
  TreeGridStatus,
};
