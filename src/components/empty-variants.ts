import { cva } from "class-variance-authority"

/*
 * Empty style variants (cva), from the shadcn/ui registry's `empty`
 * (https://ui.shadcn.com/r/styles/new-york-v4/empty.json), re-pointed to JLU
 * tokens. Kept beside empty.tsx per the repo's variants rule.
 */

export const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-container text-on-surface [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)
