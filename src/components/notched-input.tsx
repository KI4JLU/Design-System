import * as React from "react";
import { cn } from "../lib/utils";

export interface NotchedInputProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** The field's name, set in small capitals into a gap of its top border. Also its label. */
  label: React.ReactNode;
  /** Classes for the outer box (width, margin); the rest of the props go to the `<input>`. */
  className?: string;
}

/**
 * A one-line field whose label sits in a gap of its top border, in small capitals
 * („STIMME 1“) — for a row of named values where a label above each field would double the
 * row's height (the voices of a transcript).
 *
 * The frame is a `fieldset` whose `legend` holds an invisible copy of the label, so the
 * browser cuts the gap into the border itself: it works on any surface, with no background
 * patch behind the label. The visible `<label>` lies over that gap and names the input.
 * Focus, invalid and disabled states are the framed field's (`fieldVariants` default).
 */
const NotchedInput = React.forwardRef<HTMLInputElement, NotchedInputProps>(
  ({ label, id, className, ...props }, ref) => {
    const autoId = React.useId();
    const inputId = id ?? autoId;
    // One type for the label and its invisible twin in the legend, so the gap fits the text.
    const labelType = "text-xs leading-4 font-semibold uppercase tracking-wider whitespace-nowrap";
    return (
      <div data-slot="notched-input" className={cn("relative w-full pt-2", className)}>
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "peer relative z-10 block w-full bg-transparent px-4 py-3 text-sm text-on-surface outline-none",
            "placeholder:text-placeholder disabled:cursor-not-allowed",
          )}
          {...props}
        />
        <fieldset
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 bottom-0 m-0 min-w-0 px-3 transition-all",
            "rounded-[var(--ui-radius-control,var(--radius-field))] border border-outline-variant bg-surface-container-lowest",
            "peer-focus-visible:ring-(length:--field-focus-halo) peer-focus-visible:ring-primary/10",
            "peer-aria-[invalid=true]:border-error peer-aria-[invalid=true]:peer-focus-visible:ring-error/10",
            "peer-disabled:opacity-60",
          )}
        >
          <legend className={cn("invisible h-4 max-w-full px-1", labelType)}>{label}</legend>
        </fieldset>
        <label
          htmlFor={inputId}
          className={cn(
            "absolute top-0 left-4 z-10 max-w-[calc(100%-2rem)] truncate text-on-surface-variant",
            "peer-aria-[invalid=true]:text-error peer-disabled:opacity-60",
            labelType,
          )}
        >
          {label}
        </label>
      </div>
    );
  },
);
NotchedInput.displayName = "NotchedInput";

export { NotchedInput };
