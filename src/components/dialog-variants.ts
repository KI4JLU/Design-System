import { cva } from "class-variance-authority";

/**
 * DialogFooter layouts (cva). `end`: actions at their own width, right-aligned.
 * `fill`: a two-column row of equal halves; a lone action takes the right
 * one, where the primary action of a pair sits.
 */
export const dialogFooterVariants = cva("flex flex-col-reverse gap-2", {
  variants: {
    layout: {
      end: "sm:flex-row sm:justify-end",
      fill: "gap-3 sm:grid sm:grid-cols-2 [&>*]:w-full sm:[&>:only-child]:col-start-2",
    },
  },
  defaultVariants: {
    layout: "end",
  },
});

/**
 * DialogContent size and scrolling (cva). `size` names how wide the dialog may be, as `Container`
 * names a page's width: `md` (default, 32rem), `lg` (36rem, a few fields or an invitation),
 * `xl` (42rem, a form with lists) and `reading` (48rem, text to read — release notes, an article),
 * which also takes a wider inset on every side (2.5rem from `sm` up) so the text sits away from the edges,
 * a page's headline type for the `DialogTitle` and a step of room above the `DialogBody`.
 * `palette`: a command or search palette — see `DialogContent`.
 * Never set the width or the inset with a class at the call site.
 *
 * `scrollable`: content taller than 90% of the viewport scrolls inside the dialog instead of
 * leaving the screen. The content grid then has one column that can shrink (`minmax(0, 1fr)`), so
 * an unbreakable word (a long name) is cut or wrapped by its own element instead of widening the
 * dialog past its size. `scrollable="body"` keeps the header and the footer in view instead: the
 * content is a column, the last child a view (a `form`, a `div`) that is a `flex min-h-0 flex-col`
 * holding a `DialogBody` (the part that scrolls) and, below it, the `DialogFooter`.
 */
export const dialogContentVariants = cva("", {
  variants: {
    size: {
      md: "max-w-lg",
      lg: "max-w-xl",
      xl: "max-w-2xl",
      reading: "max-w-3xl sm:[--dialog-inset:2.5rem]",
      // Placement and surface in `DialogContent` (`paletteClassName`).
      palette: "",
    },
    scrollable: {
      true: "max-h-9/10 grid-cols-[minmax(0,1fr)] overflow-y-auto",
      // Header and footer stay: the content is a column (an eyebrow, a header and a view, in any
      // number) whose view may shrink (`min-h-0`), and only a `DialogBody` in it scrolls. Where a
      // short screen leaves the body no room, the whole dialog scrolls. See `DialogBody`.
      body: "max-h-9/10 flex flex-col overflow-y-auto",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    scrollable: false,
  },
});
