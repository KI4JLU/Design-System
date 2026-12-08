import { cva } from 'class-variance-authority';
import type { MeterTone } from './meter';

export const FILL_CLASS: Record<MeterTone, string> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-error',
  info: 'bg-info',
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  // The free share stays unfilled in forced colours; `cn` lets this win over the fill's Highlight.
  track: 'bg-chart-track forced-colors:bg-[Canvas]',
};

export const TEXT_CLASS: Record<MeterTone, string> = {
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-error',
  info: 'text-info',
  'chart-1': 'text-chart-1',
  'chart-2': 'text-chart-2',
  'chart-3': 'text-chart-3',
  'chart-4': 'text-chart-4',
  track: 'text-on-surface-variant',
};

export const meterFillVariants = cva(
  // Forced colours drop the fills: system colours and a rule between the shares keep the bar readable.
  'forced-colors:border-e forced-colors:border-[Canvas] forced-colors:bg-[Highlight] absolute inset-0 -translate-x-(--meter-offset) transition-[translate,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none rtl:translate-x-(--meter-offset)',
  { variants: { tone: FILL_CLASS } },
);
