import { cva } from "class-variance-authority";

/**
 * Grid — responsive column grid. `cols` is the DESKTOP column count; the
 * mobile collapse (1 column, then stepwise up) is built in, so call sites
 * never write their own breakpoint ladder.
 *
 * **`cols="auto"` is the one that does not count columns at all**, and for a
 * card grid it is usually the right answer. The numbered variants are a
 * BREAKPOINT ladder: they change at the viewport's width, in steps, wherever
 * Tailwind's `md`/`xl` happen to fall. That is correct for a layout with a
 * designed column count and wrong for a wall of cards, where what matters is
 * how many cards FIT — `cols={3}` reaches three only at `xl` (1280px), so
 * every width from 768 to 1279 renders two columns with room to spare.
 *
 * `auto` fills as many equal tracks as fit at `--grid-min-card` (17.5rem /
 * 280px), so the count follows the actual width of the container and keeps
 * following it inside a shell whose side columns collapse and expand.
 *
 * **`cols="pair"` is `auto` for wide cards, at most two**: two columns once
 * each card gets 28rem, otherwise ONE card across the whole width (a card
 * with a description and a row of facts that must not wrap). The count follows
 * the container, so a shell's sidebar or a narrow window gives one column even
 * at a desktop viewport, where `cols={2}` would already split at `md`.
 *
 * **`cols="aside"` is a main column and a fixed side column**, not a count: the
 * content takes the rest, the side column is `--grid-aside-width` wide
 * (default 18rem, set it on the grid or an ancestor), and from `lg` down both
 * stack in one column, the aside after the content. The cells keep their own
 * height (`items-start`): a settings column must not stretch to a tall board.
 * **`cols="aside-start"`** is the same pair the other way round: the fixed
 * column first (a list of choices beside the preview of the one chosen), the
 * content in the rest; stacked, the narrow column comes first, as in the DOM.
 *
 * `auto-fill` rather than `auto-fit`: `auto-fit` collapses the empty tracks, so
 * a grid holding one card stretches it across the whole row. A card that is
 * card-sized whether it has neighbours or not is what a wall of cards needs.
 */
export const gridVariants = cva("grid", {
  variants: {
    cols: {
      1: "grid-cols-1",
      2: "grid-cols-1 md:grid-cols-2",
      3: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
      auto: "grid-cols-[repeat(auto-fill,minmax(min(17.5rem,100%),1fr))]",
      // At most two wide cards, as many as fit: two tracks once each gets
      // 28rem (448px), else one card across the whole width. `max(28rem, 34%)`
      // caps it at two — three tracks of 34% never fit.
      pair: "grid-cols-[repeat(auto-fill,minmax(min(100%,max(28rem,34%)),1fr))]",
      // Like `auto` for small portrait tiles (FileTile, 9.5rem / 152px).
      tiles: "grid-cols-[repeat(auto-fill,minmax(min(9.5rem,100%),1fr))]",
      // A main column and a fixed side column (settings beside a board).
      aside: "grid-cols-1 items-start lg:grid-cols-[minmax(0,1fr)_var(--grid-aside-width,18rem)]",
      // The fixed column first, the content in the rest (a list of choices beside its preview).
      "aside-start": "grid-cols-1 items-start lg:grid-cols-[var(--grid-aside-width,18rem)_minmax(0,1fr)]",
    },
    gap: {
      sm: "gap-stack-sm",
      md: "gap-stack-md",
      lg: "gap-stack-lg",
      gutter: "gap-gutter",
    },
  },
  defaultVariants: {
    cols: 2,
    gap: "gutter",
  },
});
