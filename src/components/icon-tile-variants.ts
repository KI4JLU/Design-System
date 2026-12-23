import { cva } from "class-variance-authority";
import { badgeFilledTones } from "./badge-variants";

/**
 * IconTile style variants (cva).
 *
 * `tone`: `primary` (the primary container), `neutral`, `solid` (the solid
 * primary) and `accent` (the colour of the card it sits on, `--card-accent`,
 * see `cardAccentStyle`; its glyph black or white, whichever reads) are the
 * tile's own. `tint` and the status tones (`success`, `warning`, `caution`,
 * `error`, `info`) are Badge's `filled` tones (`badgeFilledTones`), so a tile
 * and a badge of one tone always match — `tint` is Badge's `primary`, the
 * accent's light tint.
 *
 * `size`: `sm` 28px, `md` 36px (the tile radius), `lg` 40px (rounded like a
 * card's corner, the media of an Item), `xl` 48px, `2xl` 56px (an empty
 * state's emblem: „Noch keine Zusammenfassung"), `3xl` 88px (a state's emblem
 * in the middle of a card: a running recording).
 *
 * `shape`: `square` (default, the size's radius) or `circle`. `halo`: an 8px
 * ring around the tile — a soft emblem for a state, as a recording's
 * microphone. Its colour is the tile's strongest one, so it shows on a light
 * card: the fill at 15 % on a solid tile (`primary`, `solid`, `accent`, whose
 * glyph is white), the glyph at 10 % on a light one (`neutral`, `tint`, the
 * status tones). The ring is a shadow and takes no room: give the tile 8px of
 * space around it.
 *
 * The halo sets `--icon-tile-halo` on its own tile (the glyph mix), so a tile
 * never takes a parent tile's colour (custom properties inherit); a solid
 * tone overrides it on the same tile with a doubled selector (`[&&]:`).
 */
export const iconTileVariants = cva(
  "inline-flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        // A solid tile's glyph is white and would ring white on a white card: its
        // halo (`--icon-tile-halo`, read only with `halo`) is the fill at 15 %,
        // doubled (`[&&]:`) to beat the halo's own glyph mix on the same tile.
        primary:
          "bg-primary-container text-on-primary-container [&&]:[--icon-tile-halo:color-mix(in_oklab,var(--color-primary-container)_15%,transparent)]",
        // `fill`, not `surface-container-high`: in dark mode that is the hover tone itself
        // (night-750), so a neutral tile vanished on a hovered card or row. `fill` is the same
        // value in light, a step lighter in dark (0.149.0, reported by the factory board).
        neutral: "bg-fill text-on-surface-variant",
        solid: "bg-primary text-on-primary [&&]:[--icon-tile-halo:color-mix(in_oklab,var(--color-primary)_15%,transparent)]",
        accent:
          "bg-[var(--card-accent,var(--color-primary))] text-[var(--card-on-accent,var(--color-on-primary))] [&&]:[--icon-tile-halo:color-mix(in_oklab,var(--card-accent,var(--color-primary))_15%,transparent)]",
        tint: badgeFilledTones.primary,
        success: badgeFilledTones.success,
        warning: badgeFilledTones.warning,
        caution: badgeFilledTones.caution,
        error: badgeFilledTones.error,
        info: badgeFilledTones.info,
      },
      size: {
        sm: "size-7 [&_svg]:size-4",
        md: "size-9 [&_svg]:size-[18px]",
        lg: "size-10 [&_svg]:size-5",
        xl: "size-12 [&_svg]:size-6",
        "2xl": "size-14 [&_svg]:size-6",
        "3xl": "size-22 [&_svg]:size-9",
      },
      // The radius is the shape's: one class per size and shape (compoundVariants below), so the
      // helper used on its own (without `cn`) never emits two radii that fight in the stylesheet.
      shape: {
        square: "",
        circle: "rounded-full",
      },
      halo: {
        false: "",
        // One ring colour, set on this tile: the glyph at 10 % — also with no tone
        // (`tone={null}`, the caller's colours) — unless a solid tone overrides it.
        true: "ring-8 ring-[color:var(--icon-tile-halo)] [--icon-tile-halo:color-mix(in_oklab,currentColor_10%,transparent)]",
      },
    },
    compoundVariants: [
      { shape: "square", size: ["sm", "md"], class: "rounded-[var(--ui-radius-tile)]" },
      { shape: "square", size: ["lg", "xl"], class: "rounded-xl" },
      { shape: "square", size: ["2xl", "3xl"], class: "rounded-2xl" },
    ],
    defaultVariants: {
      tone: "primary",
      size: "md",
      shape: "square",
      halo: false,
    },
  },
);
