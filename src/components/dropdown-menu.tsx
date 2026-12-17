import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { menuItemVariants } from "./menu-item-variants";

const contentClass =
  "z-50 min-w-40 overflow-hidden rounded-[var(--ui-radius-box)] border border-outline-variant bg-surface-container-lowest p-1.5 text-on-surface shadow-overlay";

const itemClass = [
  "cursor-default rounded-[var(--ui-radius-row)] no-underline select-none [&_svg]:size-[18px]",
  // The highlight fill is the focus indicator, so no ring on top of it.
  "data-[highlighted]:bg-surface-container-low data-[highlighted]:outline-none focus-visible:ring-0",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-60",
];

/**
 * A menu of actions that opens from a button: the user menu, a row's „more"
 * menu, a sort menu. For a panel that is not a list of actions use `Popover`.
 * Built on Radix. Replaces the hand-rolled menu
 * containers (fixed-inset click-away, outside-click useEffect): Radix
 * provides Escape-to-close, arrow-key navigation, typeahead, focus return,
 * and the menu/menuitem ARIA wiring. Items speak the MenuItem vocabulary
 * (menuItemVariants) — `variant="destructive"` for dangerous actions,
 * `asChild` for links. A Button trigger shows its open state automatically
 * via `data-state="open"` (see button-variants).
 *
 * The one look: a white card on the box radius (16px) with a 6px inset;
 * 36px rows on the row radius with 18px icons and a quiet hover fill;
 * destructive rows tint red on hover. `DropdownMenuSub` + `SubTrigger` +
 * `SubContent` nest a menu (the trigger draws its own trailing chevron;
 * ArrowRight / ArrowLeft open and close it). `DropdownMenuRadioGroup` +
 * `DropdownMenuRadioItem` are a one-of-many choice (a language picker): Radix
 * sets `role="menuitemradio"` and `aria-checked`, the chosen row is primary
 * and carries a dot at the end of the row, and a choice keeps the menu's own
 * keyboard model (arrows, typeahead, Escape).
 */
function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root {...props} />;
}
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
const DropdownMenuGroup = DropdownMenuPrimitive.Group;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownMenuPortal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(contentClass, className)}
      {...props}
    />
  </DropdownMenuPortal>
));
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

export interface DropdownMenuItemProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>,
    Pick<VariantProps<typeof menuItemVariants>, "variant" | "selected"> {}

const DropdownMenuItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Item>,
  DropdownMenuItemProps
>(({ className, variant, selected, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      menuItemVariants({ variant, selected }),
      itemClass,
      variant === "destructive" && "data-[highlighted]:bg-error/10",
      className,
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

/**
 * One option of a `DropdownMenuRadioGroup`. shadcn's structure (an `ItemIndicator` inside the
 * row), on the DS row look; the chosen row reads primary and medium and ends in a dot.
 *
 * `indicator="check"` (0.136.0) ends it in a 16px check instead, the mark of `Select`,
 * `FilterMenu` and `ActionMenu` — for a picker of the current device or source (a recording's
 * microphone). Opt-in: the dot stays the default.
 */
export interface DropdownMenuRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem> {
  /** The chosen row's mark at the end: `dot` (default) or `check`. */
  indicator?: "dot" | "check";
}

const DropdownMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>,
  DropdownMenuRadioItemProps
>(({ className, children, indicator = "dot", ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      menuItemVariants(),
      itemClass,
      "data-[state=checked]:font-medium data-[state=checked]:text-primary",
      className,
    )}
    {...props}
  >
    {children}
    <DropdownMenuPrimitive.ItemIndicator className="ml-auto flex" data-indicator={indicator}>
      {indicator === "check" ? (
        <Check aria-hidden="true" className="!size-4" />
      ) : (
        <Circle aria-hidden="true" className="!size-2 fill-current" />
      )}
    </DropdownMenuPrimitive.ItemIndicator>
  </DropdownMenuPrimitive.RadioItem>
));
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn("px-3 py-2 text-xs font-semibold text-on-surface-variant", className)}
    {...props}
  />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

const DropdownMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn("mx-2.5 my-1.5 h-px bg-outline-variant", className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

/** A row that opens a nested menu; renders its own trailing chevron. */
const DropdownMenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      menuItemVariants(),
      itemClass,
      "data-[state=open]:bg-surface-container-low",
      className,
    )}
    {...props}
  >
    {children}
    <ChevronRight aria-hidden="true" className="ml-auto !size-4 text-on-surface-variant" />
  </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;

const DropdownMenuSubContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <DropdownMenuPortal>
    <DropdownMenuPrimitive.SubContent
      ref={ref}
      sideOffset={sideOffset}
      className={cn(contentClass, className)}
      {...props}
    />
  </DropdownMenuPortal>
));
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
