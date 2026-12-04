import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";

/**
 * The bar that floats at the bottom of a list or grid while items are
 * selected: how many are selected, the batch actions, and a way to clear the
 * selection. Mount it inside the scrolling content, after the list: it is
 * `sticky` to the bottom edge of the scroller, so it never covers the app
 * shell's other panes. On a narrow pane the actions wrap. The bar is inverse
 * (dark on a light theme, light on a dark one) to stand out from the list.
 *
 * Hand-built on the registry contract (docs/COMPONENT_GUIDELINES.md): no
 * shadcn registry has a selection bar. A named `group` (ordinary Tab order —
 * not an APG toolbar). The count is also announced through a visually hidden
 * `status` that stays mounted while the bar comes and goes, so the first
 * selection and the return to none are heard. When the bar disappears with
 * focus inside it (Clear, or an action that empties the selection), focus
 * goes to `returnFocusRef`.
 */
export interface SelectionActionBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "aria-label"> {
  /** Names the group, e.g. „Ausgewählte Dateien". */
  "aria-label": string;
  /** Number of selected items. The bar shows only while it is above 0. */
  count: number;
  /** The count text, e.g. „3 ausgewählt". */
  countLabel: React.ReactNode;
  /** What the status announces when the selection is emptied, e.g. „Keine Auswahl". */
  emptyLabel?: string;
  /** Clears the selection; shows the trailing ✕ button. */
  onClear?: () => void;
  /** Accessible name of the clear button. */
  clearLabel?: string;
  /** Where focus goes when the bar disappears while it holds focus. */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

const SelectionActionBar = React.forwardRef<HTMLDivElement, SelectionActionBarProps>(
  (
    { count, countLabel, emptyLabel = "", onClear, clearLabel = "Clear selection", returnFocusRef, className, children, ...props },
    ref,
  ) => {
    const focusInside = React.useRef(false);
    const shown = count > 0;

    React.useLayoutEffect(() => {
      if (shown || !focusInside.current) return;
      focusInside.current = false;
      returnFocusRef?.current?.focus();
    }, [shown, returnFocusRef]);

    return (
      <>
        <span role="status" className="sr-only" data-slot="selection-action-bar-status">
          {shown ? countLabel : emptyLabel}
        </span>
        {shown && (
          <div
            ref={ref}
            role="group"
            data-slot="selection-action-bar"
            onFocus={() => { focusInside.current = true; }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focusInside.current = false;
            }}
            className={cn(
              "sticky bottom-4 z-20 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-3xl bg-inverse-surface py-1 ps-4 pe-1 text-sm text-inverse-on-surface shadow-overlay",
              // Inverse, for contrast over the list it floats on: the actions
              // (ghost Buttons the caller passes) take the bar's colours.
              "[&_button]:text-inverse-on-surface [&_button:hover]:bg-inverse-on-surface/12 [&_button]:ring-offset-inverse-surface",
              className,
            )}
            {...props}
          >
            <span aria-hidden="true" data-slot="selection-action-bar-count" className="me-2 whitespace-nowrap font-medium">
              {countLabel}
            </span>
            {children}
            {onClear && (
              <Button type="button" variant="ghost" size="icon" className="size-8 rounded-full" aria-label={clearLabel} onClick={onClear}>
                <X aria-hidden="true" className="size-4" />
              </Button>
            )}
          </div>
        )}
      </>
    );
  },
);
SelectionActionBar.displayName = "SelectionActionBar";

export { SelectionActionBar };
