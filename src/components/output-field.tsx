import * as React from "react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { fieldVariants } from "./field-variants";

/**
 * A read-only field for a computed result (a translation, a generated summary): an `<output>`
 * framed like the `Textarea` it answers. It is a polite live region, so a screenreader reads the
 * result once it arrives; `pending` marks it busy meanwhile so the spinner or placeholder inside
 * is not announced. `htmlFor` names the field(s) the result belongs to, `aria-label` names it when
 * no visible label does. Children are free: text, a spinner, an error badge.
 *
 * Use `Textarea readOnly` instead for text the user should be able to select and tab into as a
 * field; an output is not a form control.
 */
export interface OutputFieldProps
  extends React.ComponentProps<"output">,
    VariantProps<typeof fieldVariants> {
  /** A result is on its way: sets `aria-busy`. */
  pending?: boolean;
}

const OutputField = React.forwardRef<HTMLOutputElement, OutputFieldProps>(
  ({ className, variant, pending, ...props }, ref) => (
    <output
      ref={ref}
      aria-live="polite"
      aria-busy={pending}
      className={cn(
        fieldVariants({ variant }),
        "block overflow-y-auto",
        (variant ?? "default") === "default" && "min-h-24",
        className,
      )}
      {...props}
    />
  ),
);
OutputField.displayName = "OutputField";

export { OutputField };
