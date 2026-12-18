import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { containerVariants } from "./container-variants";

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {
  /** Render the single child (a `<main>`, a `<section>`) as the column, instead of nesting a `div`. */
  asChild?: boolean;
}

/**
 * The centered page column: page margins from the spacing tokens (`px-gutter`
 * on mobile, `px-margin-page` from `md` up) and one named page width. Every
 * page sits in a `Container` — directly, or through a template that renders
 * one itself.
 *
 * `size` names the role of the page, not a size step. Never set the width with
 * a `max-w-*` class at the call site — pick the size, or add one here.
 */
const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp ref={ref} className={cn(containerVariants({ size, className }))} {...props} />
    );
  },
);
Container.displayName = "Container";

export { Container };
