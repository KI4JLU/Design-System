import { cva } from "class-variance-authority";

/**
 * NavItem style variants (cva). Formalizes the sidebar-row pattern: flat
 * rows on the row radius (`--ui-radius-row`), `level` picks top-level vs.
 * nested sizing, `active` carries the current-page state — a primary tint
 * with primary text, never a filled bar. Top-level rows are 38px: 14px text,
 * an 18px icon, 10px side inset.
 *
 * `collapsed` is the icon-only form a collapsed `SidePanel` puts its rows into. It hides
 * every **element** child that is not an `<svg>` and centers what is left, so
 * the row keeps its own height and inset (and therefore its hit target) at
 * the narrower column width. Two consequences worth knowing:
 *  - the rule is written as a child selector on the row itself, so it works
 *    identically when `asChild` renders a router `<a>` — the class lands on
 *    the `<a>`, and the `<a>`'s children are what gets hidden;
 *  - it cannot hide a bare **text node** (`<NavItem>Team</NavItem>`), because
 *    CSS has no selector for one. That is why `NavItem`'s `label` prop also
 *    sets `aria-label`: the accessible name is then guaranteed regardless, and
 *    the visual contract ("put the row's text in an element") is stated on the
 *    prop.
 *
 * **Disabled.** The native `disabled` (a `<button>` row) and `aria-disabled`
 * (an `asChild` link, which has no `disabled`) both turn the text and icon to
 * `on-disabled`, show `cursor-not-allowed` and drop the hover fill.
 *
 * `withDescription` lays the row out as a grid so `NavItem`'s `description`
 * lands on a second line under the label: every other child stays in the first
 * row, one column each; the label column (the second when the row starts with
 * an `<svg>`, else the first) takes the free width, and the description sits
 * under it. Bare text cannot be placed by a child selector, so NavItem wraps
 * text runs in a `<span>` while this is on. NavItem only sets it while not
 * collapsed — collapsed, the row is the flex icon tile and the description is
 * one more hidden child.
 */
export const navItemVariants = cva(
  [
    "flex w-full items-center rounded-[var(--ui-radius-row)] transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface [&_svg]:shrink-0",
    "disabled:cursor-not-allowed disabled:text-on-disabled disabled:hover:bg-transparent",
    "aria-disabled:cursor-not-allowed aria-disabled:text-on-disabled aria-disabled:hover:bg-transparent",
  ],
  {
    variants: {
      level: {
        top: "h-[38px] gap-2.5 px-2.5 font-body-base text-sm [&_svg]:size-[18px]",
        sub: "h-9 gap-2.5 px-2.5 font-body-base text-sm [&_svg]:size-4",
      },
      active: {
        true: "",
        false: "text-on-surface hover:bg-hover [&_svg]:text-on-surface-variant",
      },
      collapsed: {
        true: "justify-center [&>*:not(svg)]:hidden",
        false: "",
      },
      withDescription: {
        true: [
          "grid grid-cols-[minmax(0,1fr)] gap-y-0.5 text-start",
          "has-[>svg:first-child]:grid-cols-[auto_minmax(0,1fr)]",
          "[&>*:not([data-slot=nav-item-description])]:row-start-1",
          "[&:has(>svg:first-child)>[data-slot=nav-item-description]]:col-start-2",
        ],
        false: "",
      },
    },
    compoundVariants: [
      {
        level: "top",
        active: true,
        className: "bg-primary/10 font-medium text-primary",
      },
      {
        level: "sub",
        active: true,
        className: "bg-primary/10 font-medium text-primary",
      },
    ],
    defaultVariants: {
      level: "top",
      active: false,
      collapsed: false,
      withDescription: false,
    },
  },
);

/**
 * NavItem's second line: smaller than the label, in the row's own (already
 * muted, or on-primary when active) text colour, so it follows active and
 * disabled without colours of its own.
 */
export const navItemDescriptionVariants = cva("col-start-1 row-start-2 font-body-base font-normal", {
  variants: {
    level: {
      top: "text-sm",
      sub: "text-xs",
    },
  },
  defaultVariants: {
    level: "top",
  },
});
