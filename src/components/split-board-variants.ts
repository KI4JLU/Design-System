import { cva } from "class-variance-authority";

/**
 * The text inset of a board's field: generous at the start, and the end side kept clear of the
 * `SplitBoardCorner` button. Put it on the field (`Textarea variant="inline"`, a `contentEditable`
 * result) so text never runs under a corner action.
 */
export const splitBoardInsetClassName = "py-5 ps-6 pe-14";

/**
 * The read-only content area (`SplitBoardContent`): the board field's insets and height, filling
 * the pane, scrolling inside it, long words broken.
 */
export const splitBoardContentClassName = `min-h-72 flex-1 overflow-y-auto break-words ${splitBoardInsetClassName}`;

/**
 * Where a `SplitBoardCorner` sits in its body (cva). `button` (default): a 32px icon button, 12px
 * from the top and end edges. `badge`: a small status badge, 20px in. Logical properties, so it
 * follows the text direction.
 */
export const splitBoardCornerVariants = cva("absolute", {
  variants: {
    inset: {
      button: "end-3 top-3",
      badge: "end-5 top-5",
    },
  },
  defaultVariants: {
    inset: "button",
  },
});
