import * as React from "react";
import { Plus } from "lucide-react";
import { legibleColor } from "../lib/legible-color";
import { useScrollFade } from "../lib/use-scroll-fade";
import { cn } from "../lib/utils";
import { filterChipVariants } from "./filter-chips-variants";

/**
 * Single-select filter strip: a row of pill chips above a list, exactly one of
 * them active, with an optional trailing action chip for adding a new one.
 *
 * The shape is the one a messenger's chat filter uses — „Alle · Favoriten ·
 * <category> · +" — and it is for the case `SegmentedControl` and `FilterMenu`
 * both get wrong:
 *   - `SegmentedControl` is a JOINED row inside one rounded border. It reads as
 *     one control with segments, which suits a fixed axis (Tag/Woche/Monat) and
 *     not an open-ended list the user extends at runtime;
 *   - `FilterMenu` hides the options behind a dropdown, so the available
 *     filters are invisible until opened — the opposite of what this strip is
 *     for, where seeing the categories IS the point.
 *
 * **Controlled, and exactly one chip is active.** `value` always names a chip;
 * there is deliberately no „nothing selected" state, because the first option
 * is „Alle" — an unfiltered list is a selection, not the absence of one. A
 * `value` matching no option renders every chip inactive rather than throwing,
 * which is the readable failure when a stored filter outlives the category it
 * named.
 *
 * **ARIA: a group of toggle buttons, not a tablist and not a radiogroup.**
 *   - not `tablist`: tabs switch PANELS and owe the reader arrow-key roving
 *     focus. These chips filter one list in place; there is no second panel;
 *   - not `radiogroup`: APG's radio pattern also requires roving focus and
 *     Home/End, which would make Tab skip past the whole strip — wrong for a
 *     row whose chips are individually reachable controls;
 *   - so `role="group"` + `aria-pressed` per chip, which is exactly what
 *     `SegmentedControl` in this library already does for the same "one of
 *     these is on" shape. One convention, not two.
 * Name the group: pass `aria-label` saying what is being filtered.
 *
 * The strip SCROLLS horizontally rather than wrapping (`overflow-x-auto` +
 * `shrink-0` chips). Wrapping would change the height of the chrome above a
 * list as categories are added, which moves the list under the reader's cursor;
 * scrolling keeps the row one line tall whatever it holds.
 *
 * The scrollbar is hidden and an edge that has more chips beyond it fades out
 * instead (`useScrollFade`, the same treatment as `PromptSuggestions`): a
 * scrollbar on a row this short is drawn across the chips (macOS overlay bars)
 * or adds a bar taller than the gap below it. The active chip is scrolled into
 * view whenever `value` changes, so a stored filter is never off screen and a
 * click on a chip half under the fade reveals the next one.
 */

export interface FilterChipsOption {
  /** Stable id. `value` is compared against this. */
  value: string;
  label: string;
  /** Optional leading icon — a star on „Favoriten", say. */
  icon?: React.ReactNode;
  /**
   * Colour-codes the chip: a leading dot, and the active state is tinted in it
   * instead of `primary`. Any CSS colour; `categoryColor(id)` gives a stable
   * one from the category palette. The label stays `on-surface` for contrast;
   * a colour that would vanish on the surface is inverted (`legibleColor`).
   */
  color?: string;
  /**
   * A count after the label (0.103.0) — how many items the chip would show.
   * Muted, tabular figures; part of the chip's name ("Themen 3").
   */
  count?: number;
}

export interface FilterChipsProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  options: FilterChipsOption[];
  /** The active option's `value`. */
  value: string;
  onValueChange: (value: string) => void;
  /**
   * Shows the trailing „+" chip and is called when it is pressed. Omitted, no
   * action chip renders — a consumer who cannot create a category must not be
   * shown a control that does nothing.
   */
  onAdd?: () => void;
  /**
   * Accessible name of the „+" chip. Required with `onAdd`: the chip is
   * icon-only, so without it the button has no name at all. Deliberately not
   * defaulted to a German string — every other label here comes from the
   * consumer, and a hidden default is the bug the since-removed `ThemeToggle`
   * had.
   */
  addLabel?: string;
}

/** Width of the edge fade in px — also the margin kept when scrolling the active chip into view. */
const FADE = 24;

const FilterChips = React.forwardRef<HTMLDivElement, FilterChipsProps>(
  (
    {
      options,
      value,
      onValueChange,
      onAdd,
      addLabel,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const rowRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rowRef.current as HTMLDivElement);
    useScrollFade(rowRef, { axis: "x", size: FADE });

    // Keep the active chip clear of the fades. Arithmetic on offsets, not
    // `scrollIntoView`: that would also scroll the page to the strip.
    React.useLayoutEffect(() => {
      const row = rowRef.current;
      const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!row || !chip) return;
      // `relative` on the row makes it the chips' offsetParent.
      const start = chip.offsetLeft;
      const end = start + chip.offsetWidth;
      if (start - FADE < row.scrollLeft)
        row.scrollLeft = Math.max(0, start - FADE);
      else if (end + FADE > row.scrollLeft + row.clientWidth)
        row.scrollLeft = end + FADE - row.clientWidth;
    }, [value]);

    return (
      <div
        ref={rowRef}
        role="group"
        className={cn(
          // `-m-1`/`p-1`: room for the chips' focus ring (2px + 2px offset),
          // which `overflow-x-auto` would otherwise clip, without moving the row.
          // `[scroll-padding-inline:24px]` keeps a chip focused by Tab out of the
          // fades.
          "relative -m-1 flex items-center gap-stack-sm overflow-x-auto p-1 [scroll-padding-inline:24px] [&::-webkit-scrollbar]:hidden",
          className,
        )}
        // Inline, not a utility: an app's unlayered global scrollbar rules would beat it.
        style={{ scrollbarWidth: "none", ...style }}
        {...props}
      >
        {options.map((option) => {
          const active = option.value === value;
          const color = option.color && legibleColor(option.color);
          return (
            <button
              key={option.value}
              type="button"
              // The state, not a style hook: a screen reader announces "pressed"
              // and the class only paints it.
              aria-pressed={active}
              onClick={() => onValueChange(option.value)}
              className={cn(
                filterChipVariants({ kind: "filter", active }),
                color && active && "text-on-surface",
              )}
              style={
                color && active
                  ? {
                      borderColor: color,
                      backgroundColor: `color-mix(in srgb, ${color} 18%, var(--color-surface-container-lowest))`,
                    }
                  : undefined
              }
            >
              {option.icon}
              {color && (
                <span
                  data-slot="filter-chip-dot"
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
              {option.label}
              {/* The space keeps the name "Themen 3", not "Themen3"; a flex row drops it visually. */}
              {option.count !== undefined && " "}
              {option.count !== undefined && (
                <span
                  data-slot="filter-chip-count"
                  // A pill, not bare text: "Februar 2026 2" read as a date
                  // (the 2nd), the pill reads as "2 in this month".
                  className={cn(
                    "-me-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-semibold tabular-nums",
                    active
                      ? "bg-[color-mix(in_srgb,var(--color-primary)_18%,transparent)] text-on-surface"
                      : "bg-surface-container-high text-on-surface-variant",
                  )}
                >
                  {option.count}
                </span>
              )}
            </button>
          );
        })}

        {onAdd && (
          <button
            type="button"
            aria-label={addLabel}
            onClick={onAdd}
            className={filterChipVariants({ kind: "action" })}
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
    );
  },
);
FilterChips.displayName = "FilterChips";

export { FilterChips };
