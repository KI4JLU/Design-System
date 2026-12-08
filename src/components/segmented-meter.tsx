import type { ComponentProps } from "react";
import { clampPercentage } from "../lib/percentage";
import { Meter, MeterLegend, MeterTrack, type MeterSegmentData } from "./meter";

export interface SegmentedMeterShare {
  label: string;
  description?: string;
  value: number;
  tone: "chart-1" | "chart-2" | "chart-3" | "chart-4";
}

export interface SegmentedMeterProps extends ComponentProps<"div"> {
  segments: readonly SegmentedMeterShare[];
  threshold?: { value: number; label: string };
  freeLabel?: string;
  /** Formats the values of the bar's text alternative; pass the same function to the legend. */
  format?: (value: number) => string;
}

export type SegmentedMeterLegendProps = ComponentProps<typeof MeterLegend>;

const percentText = (value: number) => `${value} %`;

/** Put the legend inside the meter to share its values, descriptions and colour keys. */
export function SegmentedMeterLegend({ format = percentText, ...props }: SegmentedMeterLegendProps) {
  return <MeterLegend format={format} {...props} />;
}

export function SegmentedMeter({ segments, threshold, freeLabel = "Frei", format = percentText, children, ...props }: SegmentedMeterProps) {
  let remaining = 100;
  const shares: MeterSegmentData[] = [];
  for (const segment of segments) {
    const value = Math.min(clampPercentage(segment.value), remaining);
    remaining = Number((remaining - value).toFixed(10));
    shares.push({ ...segment, value });
  }
  // The free share stays listed at zero, so the legend keeps its rows when the meter is full.
  shares.push({ label: freeLabel, value: remaining, tone: "track" });
  const summary = shares.map(({ label, value }) => `${label} ${format(value)}`).join(", ");
  return (
    <Meter {...props} data-slot="segmented-meter" segments={shares}>
      <div role="img" aria-label={summary} data-slot="segmented-meter-bar" className="relative">
        <MeterTrack aria-hidden="true" className="isolate" />
        {threshold && (
          <span
            data-slot="segmented-meter-marker"
            className="absolute -inset-y-1 w-0.5 bg-on-surface forced-colors:bg-[CanvasText]"
            style={{ insetInlineStart: `clamp(0px, ${clampPercentage(threshold.value)}%, calc(100% - 2px))` }}
          />
        )}
      </div>
      {threshold && <span data-slot="segmented-meter-threshold-label" className="text-xs text-on-surface-variant">{threshold.label}</span>}
      {children}
    </Meter>
  );
}
