import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { badgeVariants } from "./badge-variants";

/**
 * Status badge/chip. `tone` speaks the semantic status vocabulary
 * (success/warning/error/info/…), `appearance` picks the shape:
 * `filled` pill (status labels, KPI deltas) or `text` inline icon+text
 * (health checks). Icons are passed as children (lucide, width/height 1em);
 * add `animate-spin` on a loader icon at the call site.
 * `dot` renders a leading status dot in the tone's text color (the
 * "online"/live-status pill pattern) — decorative, the text carries the
 * meaning.
 * `asChild` renders the badge's look on its one child, as shadcn's badge: a
 * `<button>` or `<a>` child gets a hover layer, a focus ring and the pointer.
 */
export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Leading status dot in the tone color (e.g. live/online pills). */
  dot?: boolean;
  /** Merge the badge onto its child (a `<button>` or `<a>` for a clickable badge). */
  asChild?: boolean;
  /**
   * Colour-codes a filled badge outside the status tones — a category, say. Any
   * CSS colour; `categoryColor(id)` or `var(--color-category-8)` give one from
   * the category palette. Fill: the colour at 18 % over the surface (as an
   * active `FilterChips` chip); text: the colour at 45 % over `on-surface`, so
   * the 12px label keeps 4.5:1 in light and dark, hovered too. Overrides `tone`.
   */
  color?: string;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, appearance, tone, dot = false, asChild = false, color, style, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "span";
    const colored =
      color && appearance !== "text"
        ? {
            backgroundColor: `color-mix(in oklab, ${color} 18%, var(--color-surface-container-lowest))`,
            color: `color-mix(in oklab, ${color} 45%, var(--color-on-surface))`,
            ...style,
          }
        : color
          ? { color: `color-mix(in oklab, ${color} 45%, var(--color-on-surface))`, ...style }
          : style;
    return (
      <Comp
        ref={ref}
        data-slot="badge"
        className={cn(badgeVariants({ appearance, tone: color ? null : tone, className }))}
        style={colored}
        {...props}
      >
        {dot && (
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
          />
        )}
        <Slottable>{children}</Slottable>
      </Comp>
    );
  },
);
Badge.displayName = "Badge";

export { Badge };
