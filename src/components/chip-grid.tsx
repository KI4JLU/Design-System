import * as React from "react";
import { cn } from "../lib/utils";

export interface ChipGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The chips, each a cell of the grid (a `Button variant="chip"`, or a cell that holds one and its actions). */
  children?: React.ReactNode;
  /**
   * One control after the grid, in a column of its own beside its first row (the plus that adds a chip). It
   * keeps its own size; the grid takes the rest of the width.
   */
  action?: React.ReactNode;
}

/**
 * A row of equal short choices that wraps as a grid (ki-chat's samples of a voice, „Beispiel 1“ … „Beispiel 7“):
 * every chip as wide as the others, row under row, a short last row left short rather than stretched. The
 * columns follow the width the chips have beside the action, not the window's: 2, from 24rem 3, from 32rem 5 —
 * a dialog is narrow on a wide screen. `action` stands in a column of its own after the grid, beside its first
 * row, so it never takes a chip's place.
 *
 * Not a variant of `Grid`: `Grid` lays out pages by the window's width and collapses to one column on a phone;
 * chips in a dialog follow the dialog, and keep two columns at least.
 */
const ChipGrid = React.forwardRef<HTMLDivElement, ChipGridProps>(({ children, action, className, ...props }, ref) => (
  // `w-full` by default: a container query does not size itself from its content, so in a layout that does not
  // stretch it (a `Stack` aligned to the start) it would collapse. The columns follow the width the chips have
  // once the action took its own, not the whole component's.
  <div ref={ref} data-slot="chip-grid" className={cn("flex w-full items-start gap-2", className)} {...props}>
    <div className="@container min-w-0 flex-1">
      <div data-slot="chip-grid-cells" className="grid grid-cols-2 gap-2 @sm:grid-cols-3 @lg:grid-cols-5">
        {children}
      </div>
    </div>
    {action ? (
      <div data-slot="chip-grid-action" className="flex shrink-0 items-center">
        {action}
      </div>
    ) : null}
  </div>
));
ChipGrid.displayName = "ChipGrid";

export { ChipGrid };
