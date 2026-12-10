import * as React from "react";
import { cn } from "../lib/utils";

/*
 * The grid of colours a colour picker opens (`ColorField`, `SpeakerColorPicker`):
 * five round swatches a row, each a toggle button (`aria-pressed` on the
 * chosen one), in a group named for the screen reader. Internal: the pickers
 * draw the swatch itself (a flat fill, a `ColorSwatch`); the grid keeps their
 * layout, roles and focus ring the same.
 */

export interface SwatchGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The group's accessible name ("Systemfarben", "Farben"). */
  label: string;
}

const SwatchGrid = React.forwardRef<HTMLDivElement, SwatchGridProps>(({ label, className, ...props }, ref) => (
  <div ref={ref} role="group" aria-label={label} data-slot="swatch-grid" className={cn("grid grid-cols-5 gap-2", className)} {...props} />
));
SwatchGrid.displayName = "SwatchGrid";

export interface SwatchButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed"> {
  /** The colour's name: the button's accessible name. */
  label: string;
  /** The chosen colour (`aria-pressed`). Leave out on a button that is no toggle (a picker's trigger). */
  selected?: boolean;
}

/** One swatch of a `SwatchGrid`: a round toggle button (or, without `selected`, the round trigger that opens one). `group/swatch` lets the swatch inside react to its hover. */
const SwatchButton = React.forwardRef<HTMLButtonElement, SwatchButtonProps>(
  ({ label, selected, className, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      aria-pressed={selected}
      data-slot="swatch"
      className={cn(
        "group/swatch relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none",
        "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest",
        // Contrast themes drop the ring's shadow: the focus is an outline of the system's highlight there, further
        // out than a chosen colour's.
        "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-4 forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight]",
        className,
      )}
      {...props}
    />
  ),
);
SwatchButton.displayName = "SwatchButton";

export { SwatchGrid, SwatchButton };
