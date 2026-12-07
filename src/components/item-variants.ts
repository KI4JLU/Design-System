import { cva } from "class-variance-authority"

/*
 * Item style variants (cva), from the shadcn/ui registry's `item`
 * (https://ui.shadcn.com/r/styles/new-york-v4/item.json), re-pointed to JLU
 * tokens. Kept beside item.tsx per the repo's variants rule. DS addition: an
 * Item rendered as a `<button>` (`asChild`) gets the link's hover fill, fills
 * its row and starts its text at the start edge, as a link Item does.
 * DS variant `highlight`: a faint primary wash that sets one row apart from
 * its neighbours (an unread notification) without a border or a badge.
 * DS variant `selected`: the row that is chosen in a list of choices (a document to export, a
 * template): a primary border and a primary wash. Pair it with `aria-pressed` or `aria-current`
 * on the element that carries the choice; the others stay `outline`.
 */

export const itemVariants = cva(
  "group/item flex flex-wrap items-center rounded-xl border border-transparent text-sm transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring [a]:transition-colors [a]:hover:bg-surface-container-high [button]:w-full [button]:cursor-pointer [button]:text-start [button]:hover:bg-surface-container-high",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-outline-variant",
        muted: "bg-surface-container/50",
        highlight: "bg-primary/[0.035]",
        selected: "border-primary bg-primary/10",
      },
      size: {
        default: "gap-4 p-4 [--item-content-gap:calc(var(--spacing)*1)]",
        // Small rows set their lines closer (DS): title and description 2px
        // apart, through a variable `ItemContent` reads, so its own `gap-*` still wins.
        sm: "gap-2.5 px-4 py-3 [--item-content-gap:calc(var(--spacing)*0.5)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:translate-y-0.5 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 rounded-action border border-outline-variant bg-surface-container [&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 overflow-hidden rounded-action [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/*
 * ItemGroup variants (DS addition). `card`: the group framed as one card
 * (the card surface, 4px inset), its rows 2px apart — a list that stands on
 * the page on its own (a day of notifications).
 */
export const itemGroupVariants = cva("group/item-group flex flex-col", {
  variants: {
    variant: {
      default: "",
      card: "gap-0.5 rounded-xl border border-outline-variant bg-surface-container-lowest p-1 text-on-surface shadow-card",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})
