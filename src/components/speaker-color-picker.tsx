import * as React from "react";
import { cn } from "../lib/utils";
import { SPEAKER_COLORS, speakerColorVar, type SpeakerColor } from "../lib/category-color";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { ColorSwatch } from "./color-swatch";
import { SwatchButton, SwatchGrid } from "./swatch-grid";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

export interface SpeakerColorPickerLabels {
  /** The tooltip on the dot. Default "Farbe ändern". */
  change: string;
  /** Accessible name of the grid. Default "Farben". */
  palette: string;
  /** Each colour's name, for the screen reader. Default German names ("Pink", "Grün", … "Dunkelblau"). */
  colors: Record<SpeakerColor, string>;
}

const DEFAULT_LABELS: SpeakerColorPickerLabels = {
  change: "Farbe ändern",
  palette: "Farben",
  colors: {
    "category-1": "Pink",
    "category-2": "Grün",
    "category-3": "Hellgrün",
    "category-4": "Orange",
    "category-5": "Gelb",
    "category-6": "Blau",
    "category-7": "Himmelblau",
    "category-8": "Violett",
    "category-9": "Türkis",
    brand: "Dunkelblau",
  },
};

export interface SpeakerColorPickerProps {
  /** The speaker's colour, a key of `SPEAKER_COLORS`. */
  value: SpeakerColor;
  /** Called with the picked key; the grid closes. */
  onChange: (value: SpeakerColor) => void;
  /** Names the dot, with the colour after it: "Farbe von Stimme 1" → "Farbe von Stimme 1: Blau". */
  label: string;
  /** Size of the dot: `sm` / `default` / `lg` (28 / 36 / 48px), as `ColorSwatch`. */
  size?: "sm" | "default" | "lg";
  disabled?: boolean;
  labels?: Partial<Omit<SpeakerColorPickerLabels, "colors">> & { colors?: Partial<SpeakerColorPickerLabels["colors"]> };
  className?: string;
}

/*
 * The dot's reaction to the pointer, on the trigger and on each colour in the
 * grid (after ki-chat's avatar picker): it darkens under a 25 % scrim layer
 * that leaves the ring as it is, and grows by a tenth, smoothly, only where
 * motion is welcome. Never on press (no-press-squish). The open trigger keeps
 * the hover look, so it reads as the dot the grid belongs to.
 */
/* Forced colours (Windows contrast themes) would blank the dots: they keep their own colours there. */
const DOT_HOVER = cn(
  "forced-color-adjust-none",
  "relative before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:bg-scrim/25 before:opacity-0 before:transition-opacity",
  // Open: the trigger's own `aria-expanded` (its `data-state` is the tooltip's, which is closed while the grid is open).
  "group-hover/swatch:before:opacity-100 group-aria-expanded/swatch:before:opacity-100",
  "motion-safe:transition-transform motion-safe:group-hover/swatch:scale-110 motion-safe:group-aria-expanded/swatch:scale-110",
);

/**
 * A speaker's colour, picked on the speaker's own dot: the `ColorSwatch` is a
 * button ("Farbe ändern" as its tooltip) that grows and darkens under the
 * pointer and opens a grid of the ten speaker colours (`SPEAKER_COLORS`, 5×2)
 * under it. A click picks a colour and closes the grid; Escape closes it and
 * focus returns to the dot. The chosen colour has an outline in the text colour,
 * the keyboard focus the focus ring outside it.
 * The value is a key (`"category-3"`), never a colour: store it as it is.
 */
const SpeakerColorPicker = React.forwardRef<HTMLButtonElement, SpeakerColorPickerProps>(
  ({ value, onChange, label, size = "default", disabled = false, labels: overrides, className }, ref) => {
    const labels = {
      ...DEFAULT_LABELS,
      ...overrides,
      colors: { ...DEFAULT_LABELS.colors, ...overrides?.colors },
    };
    const [open, setOpen] = React.useState(false);
    const gridRef = React.useRef<HTMLDivElement>(null);
    // „Farbe ändern" is a hint for pointing at the dot. When the grid closes the focus comes back to the dot
    // (for the keyboard), and a tooltip opens on focus: it stays quiet then, until the pointer enters again or
    // the focus leaves.
    const [hint, setHint] = React.useState(false);
    const quiet = React.useRef(false);
    const setGrid = (next: boolean) => {
      setOpen(next);
      if (!next) {
        quiet.current = true;
        setHint(false);
      }
    };

    // A picker disabled while open closes, and stays closed once enabled again: its colours must not change the
    // value any more, and nothing opens without the user (set while rendering, not in an effect).
    if (disabled && open) setOpen(false);
    return (
      <Popover open={open && !disabled} onOpenChange={setGrid}>
        <Tooltip
          open={hint && !open}
          onOpenChange={(next) => {
            if (next && quiet.current) return;
            setHint(next);
          }}
        >
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <SwatchButton
                ref={ref}
                label={`${label}: ${labels.colors[value]}`}
                disabled={disabled}
                data-slot="speaker-color-picker"
                onPointerEnter={() => {
                  quiet.current = false;
                }}
                onBlur={() => {
                  quiet.current = false;
                }}
                className={cn("disabled:cursor-not-allowed disabled:opacity-50", className)}
              >
                <ColorSwatch
                  color={speakerColorVar(value)}
                  size={size}
                  // A disabled dot keeps its colour in contrast themes, only without the pointer's reaction.
                  className={disabled ? "forced-color-adjust-none" : DOT_HOVER}
                />
              </SwatchButton>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent>{labels.change}</TooltipContent>
        </Tooltip>
        <PopoverContent
          align="start"
          className="w-auto"
          aria-label={labels.palette}
          onOpenAutoFocus={(event) => {
            // Focus lands on the chosen colour, not on the grid's first one.
            event.preventDefault();
            gridRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
          }}
        >
          <SwatchGrid ref={gridRef} label={labels.palette} className="gap-3">
            {SPEAKER_COLORS.map((color) => (
              <SwatchButton
                key={color}
                label={labels.colors[color]}
                selected={color === value}
                onClick={() => {
                  onChange(color);
                  setGrid(false);
                }}
                // The chosen colour has an outline (kept in forced colours); the keyboard focus a ring further out, so both show.
                className="aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-solid aria-pressed:outline-on-surface focus-visible:ring-offset-[6px]"
              >
                <ColorSwatch color={speakerColorVar(color)} size="sm" className={DOT_HOVER} />
              </SwatchButton>
            ))}
          </SwatchGrid>
        </PopoverContent>
      </Popover>
    );
  },
);
SpeakerColorPicker.displayName = "SpeakerColorPicker";

export { SpeakerColorPicker };
