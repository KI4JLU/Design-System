import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { badgeVariants } from "./badge-variants";

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Leading status dot in the tone color (live/online pills). Decorative: the text carries the meaning. */
  dot?: boolean;
  /**
   * Merge the badge onto its child (a `<button>` or `<a>` for a clickable
   * badge) — never `onClick` on the plain badge. A clickable badge does the one
   * thing its text or `aria-label` names; a toggle is `FilterChips`.
   */
  asChild?: boolean;
  /**
   * Colour-codes a filled badge outside the status tones — a category, say. Any
   * CSS colour; `categoryColor(id)` or `var(--color-category-8)` give one from
   * the category palette. Fill: the colour at 18 % over the surface (as an
   * active `FilterChips` chip); text: the colour at 45 % over `on-surface`, so
   * the 12px label keeps 4.5:1 in light and dark, hovered too. Overrides `tone`.
   * No border in the colour by default, so the badge works flat; at raised contrast
   * (`data-contrast` `medium` or `more`) a 1px ring in the colour inside its edge (0.147.0).
   */
  color?: string;
}

/**
 * Raised contrast only: a coloured badge's colour as a ring inside its edge. An inset ring, apart
 * from `ring-*`, so a clickable badge's focus ring stays outside it.
 */
const badgeContrastRing =
  "in-data-[contrast=medium]:inset-ring-1 in-data-[contrast=medium]:inset-ring-(--badge-accent) in-data-[contrast=more]:inset-ring-1 in-data-[contrast=more]:inset-ring-(--badge-accent)";

/**
 * A short label for a state or a property: „Öffentlich", „Beta", „Fehler", a
 * count. Usually it is only read.
 *
 * `tone` speaks the system's status vocabulary; `appearance` picks the shape:
 * a `filled` pill (status labels, KPI deltas) or `text`, icon and text inline
 * (health checks). Icons are passed as children (lucide, width/height 1em);
 * add `animate-spin` on a loader icon at the call site.
 */
const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, appearance, tone, dot = false, asChild = false, color, style, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "span";
    const colored =
      color && appearance !== "text"
        ? {
            backgroundColor: `color-mix(in oklab, ${color} 18%, var(--color-surface-container-lowest))`,
            color: `color-mix(in oklab, ${color} 45%, var(--color-on-surface))`,
            "--badge-accent": color,
            ...style,
          }
        : color
          ? { color: `color-mix(in oklab, ${color} 45%, var(--color-on-surface))`, ...style }
          : style;
    return (
      <Comp
        ref={ref}
        data-slot="badge"
        className={cn(
          badgeVariants({ appearance, tone: color ? null : tone }),
          // Raised contrast only: the colour as a ring inside the edge (no size change).
          color && appearance !== "text" && badgeContrastRing,
          className,
        )}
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
