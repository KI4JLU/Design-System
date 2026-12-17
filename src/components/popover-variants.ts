import { cva } from "class-variance-authority";

/*
 * PopoverContent style variants (cva). `padding`: `default` pads the panel;
 * `none` makes it a column of edge-to-edge sections (header, scrolling body,
 * footer) that never grows past the room Radix reports. `group/popover` lets
 * the sections read the panel's padding. `size`: `default` 18rem (a picker,
 * a small form), `md` 20rem (a compact summary: the chat's context), `lg` 24rem
 * (an inbox: the bell's list). Never wider than the viewport less 1rem a side.
 */
export const popoverContentVariants = cva(
  "group/popover z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface shadow-overlay focus:outline-none",
  {
    variants: {
      size: {
        default: "w-72",
        md: "w-80",
        lg: "w-96",
      },
      padding: {
        default: "p-4",
        none: "flex max-h-(--radix-popover-content-available-height) flex-col overflow-hidden p-0",
      },
    },
    defaultVariants: {
      size: "default",
      padding: "default",
    },
  },
);
