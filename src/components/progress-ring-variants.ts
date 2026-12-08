import { cva } from "class-variance-authority";

export const progressRingRangeVariants = cva("", {
  variants: { tone: { default: "text-primary", warning: "text-warning", error: "text-error" } },
  defaultVariants: { tone: "default" },
});

// Diameters in SVG units and CSS pixels. The default matches the composer action;
// `xs` is the glyph inside an icon button and takes a thinner stroke.
export const progressRingSizes = { xs: 20, sm: 32, default: 36, lg: 40 } as const;
// A size class on the SVG: a compact button's glyph rule (`[&_svg:not([class*='size-'])]:size-4`) would shrink it.
export const progressRingSizeClass: Record<keyof typeof progressRingSizes, string> = { xs: "size-5", sm: "size-8", default: "size-9", lg: "size-10" };
export const progressRingThickness: Partial<Record<keyof typeof progressRingSizes, number>> = { xs: 3 };
