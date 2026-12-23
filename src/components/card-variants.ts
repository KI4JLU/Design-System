import type * as React from "react";
import { cva } from "class-variance-authority";
import { legibleColor, onColor } from "../lib/legible-color";

/**
 * Shared by `Card` and `SelectableCard`. Kept in its own module (see
 * button-variants.ts) so both files can import it without tripping
 * react-refresh's "only export components" rule.
 */

/**
 * The surface every card shares. `group/card` lets the parts read the card. A
 * hairline card (one with a `CardBand`) becomes a flex column, so its footer
 * can sit at the bottom; any other card keeps the layout its call site gives it.
 * `--card-inset` is the parts' inset (`CardHeader`, `CardStrip`, `CardContent`, `CardFooter`):
 * 24px, 12px in a `size="sm"` card (`data-size="sm"`). `--card-head-inset` is the side inset of
 * the head (`CardHeader`, `CardStrip`), the same unless the card is `size="xs"`: a column of tiles
 * (a board's column of `Item`s), whose content sits 8px from the edge while the head keeps 24px, so
 * its title lines up with the tiles' text (an `Item`'s 16px), and its end 12px, so the glyph of a
 * trailing icon button (its own 12px around it) lines up with the tiles' end. Set on every card, so
 * a card inside a small one has its own.
 */
export const cardSurfaceClassName =
  "group/card rounded-xl border border-surface-edge bg-surface-container-lowest text-on-surface shadow-card has-[>[data-slot=card-band]]:flex has-[>[data-slot=card-band]]:flex-col [--card-inset:--spacing(6)] [--card-head-inset:var(--card-inset)] [--card-head-end:var(--card-head-inset)] data-[size=sm]:[--card-inset:--spacing(3)] data-[size=xs]:[--card-inset:--spacing(2)] data-[size=xs]:[--card-head-inset:--spacing(6)] data-[size=xs]:[--card-head-end:--spacing(3)]";

/**
 * `CardStrip`: a row across the whole card, flush with its edges, a hairline on one side.
 * `divider`: `bottom` for a strip at the head of what follows (a title, a player), `top` for one at
 * the foot (the actions), `none` for a head that a surface of its own follows (a pipeline's dotted
 * canvas: its edge divides already; 0.147.0). `tone`: `plain` (the card's surface), `muted` (a quiet band: a group's
 * row, the foot), `raised` (a band that holds a control: a player). `size`: `default` (16px top
 * and bottom inset) or `sm` (12px). The side inset is the card's head inset (`--card-head-inset`:
 * 24px, 12px in a `size="sm"` card).
 *
 * The first strip of a card takes the card's top corners, the last its bottom corners
 * (`rounded-[inherit]`, like `CardBand`): a tinted strip at the head or the foot stays inside the
 * rounded card without `overflow-hidden` (0.146.0).
 *
 * A `muted` strip is the hover tone itself (`surface-container-low`), so inside it `--color-hover`
 * is `hover-raised` (tokens.css: one step above the surface a control stands on): an `outline` or
 * `ghost` control on it stays visible while hovered instead of merging with the strip (0.136.0).
 */
export const cardStripVariants = cva(
  "shrink-0 px-[var(--card-head-inset,--spacing(6))] border-outline-variant first:rounded-t-[inherit] last:rounded-b-[inherit]",
  {
    variants: {
      divider: { bottom: "border-b", top: "border-t", none: "" },
      tone: {
        plain: "",
        muted:
          "bg-surface-container-low [--color-hover:var(--color-hover-raised)]",
        raised: "bg-surface-container",
      },
      size: { default: "py-4", sm: "py-3" },
    },
    defaultVariants: { divider: "bottom", tone: "plain", size: "default" },
  },
);

/**
 * The light a card's colour casts (`CardBand`'s glow, `CardHairline`'s halo):
 * the colour lifted to at least mid lightness (OKLCH L ≥ 0.64) and a little
 * more saturated, hue kept. A dark colour (navy) does not glow; its lighter
 * self does. Pure CSS (relative colour syntax), like `legibleColor`.
 */
export const cardGlowColor = (color: string): string =>
  `oklch(from ${color} calc(max(l, 0.6) + 0.04) calc(c * 1.2) h / alpha)`;

/**
 * The card's `style` with its accent colour as `--card-accent`, the custom
 * property `CardBand`, `CardHairline`, `accent` and `tint` read — through
 * `legibleColor`, so a colour that would vanish on the card (white on light,
 * black on dark) is inverted. `--card-on-accent` is black or white, whichever
 * reads on it (an icon tile in the card's colour); `--card-glow` is the light
 * it casts (`cardGlowColor`). Without a colour all three stay unset and the
 * parts fall back to neutral.
 */
export const cardAccentStyle = (
  accentColor: string | undefined,
  style?: React.CSSProperties,
): React.CSSProperties | undefined =>
  accentColor
    ? ({
        ...style,
        "--card-accent": legibleColor(accentColor),
        "--card-on-accent": onColor("var(--card-accent)"),
        "--card-glow": cardGlowColor("var(--card-accent)"),
      } as React.CSSProperties)
    : style;

/**
 * The neutral accent — a list row without a category: the outline colour at
 * 35 %, a quiet grey in both themes. Pass it as `accentColor` for a neutral
 * `accent` edge. (A hairline card without a colour draws its rule in the
 * card's border colour instead, see `CardHairline`.)
 */
export const cardNeutralAccent =
  "color-mix(in oklab, var(--color-outline) 35%, transparent)";

/**
 * The flat hover of a clickable card (`Card interactive="fill"`, `StatCard` with `onClick`): the
 * hover fill of a nav row or a ghost button, kept while a popover it opens is open
 * (`data-state="open"`). It clears a `tint`'s gradient in those states, which would cover it.
 */
export const cardFillHoverClassName =
  "transition-colors hover:bg-hover hover:bg-none data-[state=open]:bg-hover data-[state=open]:bg-none";
