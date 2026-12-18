import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { buttonVariants } from "./button-variants";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** The look, and with it the weight: one `default` per area, and a delete is always red. */
  variant?: VariantProps<typeof buttonVariants>["variant"];
  /**
   * Render the single child with the button's look. A file with an address is
   * a link, not a button: `asChild` on an `<a href download>` — there is no
   * download component.
   */
  asChild?: boolean;
}

/**
 * The system's button — a `<button>` with the variants from `buttonVariants`,
 * and via `asChild` also a link. A press never changes its size: no scale, and
 * the transition covers colour, shadow and opacity only (no-press-squish.test).
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button };
