import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

interface ComboboxFieldIdProps extends React.HTMLAttributes<HTMLElement> {
  /** The consumer's id for the text input, e.g. from `FormControl`. */
  fieldId?: string;
}

/**
 * Between cmdk's `Command.Input asChild` and the text input: gives the input
 * the consumer's id. cmdk looks its input up under its own id whenever the
 * highlight moves, to focus it, and focuses the list when it finds nothing. So
 * that id stays in the page on a hidden element whose `focus()` goes to the
 * input. Not part of the package API.
 */
export const ComboboxFieldId = React.forwardRef<HTMLElement, ComboboxFieldIdProps>(
  ({ fieldId, id: cmdkId, ...props }, ref) => (
    <>
      <Slot ref={ref} {...props} id={fieldId ?? cmdkId} />
      {fieldId !== undefined ? (
        <span
          hidden
          id={cmdkId}
          ref={(standIn) => {
            if (!standIn) return;
            // Defined, not assigned: where `focus` is an accessor on the prototype
            // (Storybook's test runtime), assigning replaces it for every element.
            Object.defineProperty(standIn, "focus", {
              configurable: true,
              value: () => document.getElementById(fieldId)?.focus(),
            });
          }}
        />
      ) : null}
    </>
  ),
);
ComboboxFieldId.displayName = "ComboboxFieldId";
