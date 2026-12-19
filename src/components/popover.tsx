import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../lib/utils";
import { popoverContentVariants } from "./popover-variants";

/**
 * A small panel anchored to its trigger, for what is not a list of actions: a
 * filter panel, a picker, a short form. Built on Radix, non-modal: Escape
 * closes, focus moves into the panel and returns to the trigger, outside
 * clicks dismiss. For a list of actions use DropdownMenu instead; for a
 * filterable listbox under a text field use `Combobox` (built on this
 * Popover plus cmdk).
 */
function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root {...props} />;
}
const PopoverTrigger = PopoverPrimitive.Trigger;
const PopoverAnchor = PopoverPrimitive.Anchor;
const PopoverClose = PopoverPrimitive.Close;

export interface PopoverContentProps
  extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> {
  /**
   * `default`: the panel pads its content. `none`: a sectioned panel whose
   * parts reach its edges — `PopoverHeader`, a scrolling `PopoverBody` and
   * `PopoverFooter`, divided by hairlines (the bell's inbox). The panel never
   * grows past the space Radix reports; the body scrolls.
   */
  padding?: "default" | "none";
  /** `default` 18rem, `md` 20rem (a compact summary), `lg` 24rem (an inbox list). Never wider than the viewport. */
  size?: "default" | "md" | "lg";
}

const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(({ className, align = "center", sideOffset = 4, padding = "default", size = "default", ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      data-slot="popover-content"
      data-padding={padding}
      data-size={size}
      className={cn(popoverContentVariants({ padding, size }), className)}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

/*
 * PopoverHeader, PopoverTitle and PopoverDescription: the shadcn/ui registry's
 * (https://ui.shadcn.com/r/styles/new-york-v4/popover.json), re-pointed to JLU
 * tokens. Two DS additions on the header: in a `padding="none"` panel it pads
 * itself, and with a `PopoverAction` it lays out as a row (title, then the
 * actions at the end), as `CardHeader` does with `CardAction`. The title sets
 * its own size and weight, so an app's global `h2` rule cannot enlarge it.
 */
function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn(
        "flex flex-col gap-1 text-sm",
        "has-data-[slot=popover-action]:flex-row has-data-[slot=popover-action]:items-center",
        "group-data-[padding=none]/popover:px-4 group-data-[padding=none]/popover:pt-3 group-data-[padding=none]/popover:pb-2",
        className,
      )}
      {...props}
    />
  );
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="popover-title"
      className={cn("m-0 text-sm font-semibold", className)}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("m-0 text-on-surface-variant", className)}
      {...props}
    />
  );
}

/**
 * The header's actions (icon buttons), at its end. DS-own, after `CardAction`.
 */
function PopoverAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-action"
      className={cn("ms-auto flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  );
}

/**
 * The panel's content between header and footer. In a `padding="none"`
 * panel it scrolls when the panel runs out of room and sits between
 * hairlines; its rows (`Item`s) keep a small inset, as menu rows do. DS-own.
 */
function PopoverBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-body"
      className={cn(
        "flex flex-col",
        "group-data-[padding=none]/popover:min-h-0 group-data-[padding=none]/popover:flex-1 group-data-[padding=none]/popover:overflow-y-auto group-data-[padding=none]/popover:border-t group-data-[padding=none]/popover:border-solid group-data-[padding=none]/popover:[border-image:linear-gradient(to_right,transparent,var(--color-hairline-raised)_3rem,var(--color-hairline-raised)_calc(100%-3rem),transparent)_1] group-data-[padding=none]/popover:p-1",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The panel's closing actions — a "show all" link, a confirm button. In a
 * `padding="none"` panel it is a bar under a hairline: its actions fill it
 * edge to edge (40px, square, no press shrink). DS-own, after `CardFooter`
 * and `DialogFooter`.
 */
function PopoverFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-footer"
      className={cn(
        "flex items-center gap-2",
        "group-data-[padding=none]/popover:border-t group-data-[padding=none]/popover:border-solid group-data-[padding=none]/popover:[border-image:linear-gradient(to_right,transparent,var(--color-hairline-raised)_3rem,var(--color-hairline-raised)_calc(100%-3rem),transparent)_1] group-data-[padding=none]/popover:gap-0",
        // Sectioned: the footer is one bar and its actions fill it, flat and
        // square, focus ring inside the edge.
        "group-data-[padding=none]/popover:*:h-10 group-data-[padding=none]/popover:*:flex-1 group-data-[padding=none]/popover:*:rounded-none",
        "group-data-[padding=none]/popover:*:focus-visible:ring-inset group-data-[padding=none]/popover:*:focus-visible:ring-offset-0",
        className,
      )}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverAction,
  PopoverBody,
  PopoverFooter,
};
