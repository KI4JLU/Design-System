import type { ComponentProps } from "react";
import type { VariantProps } from "class-variance-authority";
import { clampPercentage } from "../lib/percentage";
import {
  CircularProgress, CircularProgressIndicator, CircularProgressRange, CircularProgressTrack,
} from "./circular-progress";
import { progressRingRangeVariants, progressRingSizeClass, progressRingSizes, progressRingThickness } from "./progress-ring-variants";

type AccessibleName = { "aria-label": string } | { "aria-labelledby": string };

export type ProgressRingProps = Omit<ComponentProps<"span">, "children" | "role"> &
  AccessibleName & VariantProps<typeof progressRingRangeVariants> & {
    /** The known percentage, clamped to 0–100. */
    value: number;
    /** A tick at this percentage (clamped to 0–100), shown before the value reaches it. Describe it in the details. */
    threshold?: number;
    /** The diameter: `default` matches a composer action, `xs` is the glyph inside an icon button. */
    size?: keyof typeof progressRingSizes;
    /** Formats the value for assistive technology (`aria-valuetext`), e.g. per locale. Default "33%". */
    format?: (value: number) => string;
  };

/**
 * Shows a known percentage in the space of a composer action. The arc starts at
 * twelve o'clock and updates at once under reduced motion; the caller chooses
 * when `tone` changes.
 *
 * Name the ring with `aria-label` or `aria-labelledby`. When it opens a
 * popover, the surrounding button gets its own action name that includes the
 * current usage, for people navigating by button. Composes the SVG parts of
 * [Dice UI Circular Progress](https://www.diceui.com/r/circular-progress.json).
 */
export function ProgressRing({ value, threshold, size = "default", tone, format, ref, ...props }: ProgressRingProps) {
  const diameter = progressRingSizes[size];
  const center = diameter / 2;
  const percent = clampPercentage(value);
  return (
    <CircularProgress
      {...props}
      render={<span ref={ref} />}
      data-slot="progress-ring"
      aria-describedby={props["aria-describedby"]}
      size={diameter}
      thickness={progressRingThickness[size]}
      value={percent}
      getValueText={format}
    >
      <CircularProgressIndicator className={progressRingSizeClass[size]}>
        <CircularProgressTrack />
        <CircularProgressRange className={progressRingRangeVariants({ tone })} strokeLinecap="butt" />
        {threshold !== undefined && (
          <line
            data-slot="progress-ring-threshold"
            transform={`rotate(${clampPercentage(threshold) * 3.6} ${center} ${center})`}
            x1={diameter - 7} x2={diameter} y1={center} y2={center}
            className="stroke-on-surface" strokeWidth={2}
          />
        )}
      </CircularProgressIndicator>
    </CircularProgress>
  );
}
