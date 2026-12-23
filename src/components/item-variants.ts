import { cva } from "class-variance-authority"

/*
 * Item style variants (cva), from the shadcn/ui registry's `item`
 * (https://ui.shadcn.com/r/styles/new-york-v4/item.json), re-pointed to JLU
 * tokens. Kept beside item.tsx per the repo's variants rule. DS addition: an
 * Item rendered as a `<button>` (`asChild`) gets the link's hover fill, fills
 * its row and starts its text at the start edge, as a link Item does.
 * DS addition: an Item with an `ItemTrigger` is one control — its trigger is stretched over the row
 * (the Item is its anchor, `relative`), and the row lights up on hover like a chat in the history
 * (`bg-hover`, as `SidebarCard`); the controls in its media and actions stay above it.
 * DS variant `highlight`: a faint primary wash that sets one row apart from
 * its neighbours (an unread notification) without a border or a badge.
 * DS variant `selected`: the row that is chosen in a list of choices (a document to export, a
 * template): a primary border and a primary wash. Pair it with `aria-pressed` or `aria-current`
 * on the element that carries the choice; the others stay `outline`.
 * DS variant `tinted`: a card in the accent's light tint that stands out from the text around it (a
 * file an answer made). Its `IconTile` is `tint`.
 */

export const itemVariants = cva(
  "group/item flex flex-wrap items-center rounded-xl border border-transparent text-sm transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring [a]:transition-colors [a]:hover:bg-surface-container-high [button]:w-full [button]:cursor-pointer [button]:text-start [button]:hover:bg-surface-container-high has-[[data-slot=item-trigger]]:relative has-[[data-slot=item-trigger]]:hover:bg-hover",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-outline-variant",
        // Flat at normal contrast; at raised contrast (`medium`, `more`) the tile is outlined, as
        // every raised surface is there (0.147.0).
        muted: "bg-surface-container/50 in-data-[contrast=medium]:border-outline-variant in-data-[contrast=more]:border-outline-variant",
        highlight: "bg-primary/[0.035]",
        selected: "border-primary bg-primary/10",
        tinted: "bg-primary/10 has-[[data-slot=item-trigger]]:hover:bg-primary/15",
      },
      size: {
        default: "gap-4 p-4 [--item-content-gap:calc(var(--spacing)*1)] [--item-title-size:var(--text-base)] [--item-description-size:var(--text-sm)]",
        // Small rows set their lines closer (DS): title and description 2px
        // apart, through a variable `ItemContent` reads, so its own `gap-*` still wins.
        sm: "gap-2.5 px-4 py-3 [--item-content-gap:calc(var(--spacing)*0.5)] [--item-title-size:var(--text-base)] [--item-description-size:var(--text-sm)]",
        // 0.136.0: `sm`'s spacing with smaller type — a 14px title, a 12px description — for a
        // list of choices in a narrow column (JustRAG's export documents). Every size sets the two
        // type sizes `ItemTitle` / `ItemDescription` read, so a row nested in another takes its own.
        compact: "gap-2.5 px-4 py-3 [--item-content-gap:calc(var(--spacing)*0.5)] [--item-title-size:var(--text-sm)] [--item-description-size:var(--text-xs)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/**
 * In an Item with an `ItemTrigger` (stretched over the row), `ItemMedia` and `ItemActions` let a
 * click through to the row (an `IconTile`, a time) except on their controls, which sit above it.
 */
export const itemTriggerLift =
  // The container itself is lifted (a transform on it, as ItemMedia's offset, would trap a z-index
  // set only on its children below the trigger) but lets clicks through; its controls take them.
  "group-has-[[data-slot=item-trigger]]/item:relative group-has-[[data-slot=item-trigger]]/item:z-10 group-has-[[data-slot=item-trigger]]/item:pointer-events-none group-has-[[data-slot=item-trigger]]/item:[&_:is(a,button,input,select,textarea,label,[role=button],[tabindex])]:pointer-events-auto"

export const itemMediaVariants = cva(
  [itemTriggerLift, "flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:translate-y-0.5 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none"],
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
