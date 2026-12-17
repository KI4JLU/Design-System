import * as React from "react"
import { type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "../lib/utils"

import { Separator } from "./separator"
import { Skeleton } from "./skeleton"
import { itemGroupVariants, itemMediaVariants, itemTriggerLift, itemVariants } from "./item-variants"

/** `variant="card"` frames the group as one card (DS addition, see item-variants.ts). */
function ItemGroup({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemGroupVariants>) {
  return (
    <div
      role="list"
      data-slot="item-group"
      data-variant={variant}
      className={cn(itemGroupVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={cn("my-0", className)}
      {...props}
    />
  )
}

/**
 * One entry of a list or a menu as a row: media at the start (an icon, an
 * avatar), a title and a description, actions at the end. shadcn/ui `item`.
 */
function Item({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof itemVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      data-slot="item"
      data-variant={variant}
      data-size={size}
      className={cn(itemVariants({ variant, size, className }))}
      {...props}
    />
  )
}

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        // `min-w-0` (DS): a flex child that may shrink, so a `truncate`d title cuts instead of widening the row.
        "flex min-w-0 flex-1 flex-col gap-[var(--item-content-gap,calc(var(--spacing)*1))] [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        // The row's size sets the type size (16px, a `compact` row's 14px); outside a row 16px.
        "flex w-fit items-center gap-2 text-[length:var(--item-title-size,var(--text-base))] leading-snug font-semibold",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      // `text-pretty`, not the registry's `text-balance`: balancing evens the
      // lines out, so a two-line description broke near the middle of a wide
      // row. Pretty fills each line and only avoids a lone last word.
      className={cn(
        // The row's size sets the type size (14px, a `compact` row's 12px); outside a row 14px.
        "m-0 line-clamp-2 text-[length:var(--item-description-size,var(--text-sm))] leading-normal font-normal text-pretty text-on-surface-variant",
        // A link stays above an `ItemTrigger` stretched over the row.
        "[&_a]:relative [&_a]:z-10",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

/** Bar widths and heights of an `ItemSkeleton`'s lines: title, description, meta. */
const SKELETON_LINES = ["h-4 w-3/5", "h-3 w-4/5", "h-3 w-2/5"] as const

export interface ItemSkeletonProps extends React.ComponentProps<"div"> {
  /** The `Item` size it stands in for. */
  size?: VariantProps<typeof itemVariants>["size"]
  /** Text lines, 1–3: title, description, meta. */
  lines?: 1 | 2 | 3
  /** An `IconTile` (`md`) at the start, as the row it stands in for has. */
  media?: boolean
}

/**
 * DS addition: an `Item` while it loads — the row's own padding and gap, a
 * tile where its `IconTile` (`md`) will be, a bar per text line. Put as many
 * as the first page will likely show into the same `ItemGroup`, so the list
 * has its final size. Decoration: hidden from assistive technology, the
 * region around it carries the state (`aria-busy`).
 */
function ItemSkeleton({ className, size = "default", lines = 2, media = true, ...props }: ItemSkeletonProps) {
  return (
    <div
      data-slot="item-skeleton"
      data-size={size}
      aria-hidden="true"
      className={cn(itemVariants({ size }), "flex-nowrap items-start", className)}
      {...props}
    >
      {media && <Skeleton className="size-9 shrink-0 rounded-(--ui-radius-tile)" />}
      <div className={cn("flex min-w-0 flex-1 flex-col", size === "default" ? "gap-2" : "gap-1.5")}>
        {SKELETON_LINES.slice(0, lines).map((bar) => <Skeleton key={bar} className={bar} />)}
      </div>
    </div>
  )
}

/**
 * DS addition: the row's main action, as its title text (inside `ItemTitle`). A button — or,
 * with `asChild`, a link — stretched over the whole `Item` (`::after`), so a click anywhere on the
 * row runs it and the row lights up on hover. The controls in `ItemMedia` and `ItemActions` and a
 * link in `ItemDescription` stay above it as controls of their own; their other content (an
 * `IconTile`, a time) lets the click through to the row. Its focus ring is the row's outline (an
 * `outline`, so it also shows in forced colours). The row's other actions (a menu)
 * should offer this one too, first.
 */
function ItemTrigger({
  className,
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="item-trigger"
      type={asChild ? type : (type ?? "button")}
      className={cn(
        "min-w-0 cursor-pointer truncate text-start outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus-ring",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      // Its controls stay above an `ItemTrigger` stretched over the row (`liftControls`).
      className={cn("flex items-center gap-2", itemTriggerLift, className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemTrigger,
  ItemDescription,
  ItemHeader,
  ItemFooter,
  ItemSkeleton,
}
