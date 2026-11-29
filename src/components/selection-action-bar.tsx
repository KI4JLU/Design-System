import * as React from "react";
import { X } from "lucide-react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../lib/utils";
import { Button } from "./button";

/**
 * The bar that floats at the bottom of a list or grid while items are
 * selected: how many are selected, the batch actions, and a way to clear the
 * selection. Mount it inside the scrolling content, after the list: it is
 * `sticky` to the bottom edge of the scroller, so it never covers the app
 * shell's other panes and scrolls with nothing.
 *
 * Hand-built on the registry contract (docs/COMPONENT_GUIDELINES.md): no
 * shadcn registry has a selection bar. One element, `data-slot`, `asChild`.
 * It is a `toolbar` named by `aria-label`; the count is a polite live region,
 * so a screen reader hears the selection change. Renders nothing while
 * `count` is 0.
 */
export interface SelectionActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of selected items. The bar renders only while it is above 0. */
  count: number;
  /** The visible count text, e.g. „3 ausgewählt". */
  countLabel: React.ReactNode;
  /** Clears the selection; shows the trailing ✕ button. */
  onClear?: () => void;
  /** Accessible name of the clear button. */
  clearLabel?: string;
  asChild?: boolean;
}

const SelectionActionBar = React.forwardRef<HTMLDivElement, SelectionActionBarProps>(
  ({ count, countLabel, onClear, clearLabel = "Clear selection", asChild = false, className, children, ...props }, ref) => {
    if (count <= 0) return null;
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        role="toolbar"
        data-slot="selection-action-bar"
        className={cn(
          "sticky bottom-4 z-20 mx-auto flex w-fit max-w-full items-center gap-1 rounded-full border border-outline-variant bg-surface-container-high py-1 ps-4 pe-1 text-sm text-on-surface shadow-lg",
          "animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none",
          className,
        )}
        {...props}
      >
        <span data-slot="selection-action-bar-count" aria-live="polite" className="me-2 whitespace-nowrap font-medium">
          {countLabel}
        </span>
        {children}
        {onClear && (
          <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full" aria-label={clearLabel} onClick={onClear}>
            <X aria-hidden="true" className="size-4" />
          </Button>
        )}
      </Comp>
    );
  },
);
SelectionActionBar.displayName = "SelectionActionBar";

export { SelectionActionBar };
