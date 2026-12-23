/**
 * How long a `PipelineCard` has been at work, as a status tone: under 5 min `info` (blue), under 15
 * `success` (green), under 30 `warning` (yellow), under 60 `caution` (orange), from 60 `error` (red).
 * Owner request 2026-12-22: 60 min red, over 30 orange, before that yellow, green, blue; the
 * steps under 30 min are the DS's proposal. The tone colours the card's arc and its time badge.
 */
export type PipelineTimeTone =
  "info" | "success" | "warning" | "caution" | "error";

export const pipelineTimeSteps: readonly {
  below: number;
  tone: PipelineTimeTone;
}[] = [
  { below: 5, tone: "info" },
  { below: 15, tone: "success" },
  { below: 30, tone: "warning" },
  { below: 60, tone: "caution" },
];

export function pipelineTimeTone(minutes: number): PipelineTimeTone {
  return (
    pipelineTimeSteps.find((step) => minutes < step.below)?.tone ?? "error"
  );
}

/**
 * The time's colour, per tone, as `--pipeline-time`: the arc's head and the time badge's colour
 * (`Badge color`, whose text mix keeps 4.5:1). Blue, green and red are the status tokens;
 * yellow and orange the `elapsed-*` tokens (tokens.css), set further apart than `warning` and
 * `caution`. No time: primary.
 */
export const pipelineTimeColor: Record<PipelineTimeTone | "primary", string> = {
  primary: "[--pipeline-time:var(--color-primary)]",
  info: "[--pipeline-time:var(--color-info)]",
  success: "[--pipeline-time:var(--color-success)]",
  warning: "[--pipeline-time:var(--color-elapsed-warning)]",
  caution: "[--pipeline-time:var(--color-elapsed-caution)]",
  error: "[--pipeline-time:var(--color-error)]",
};

/**
 * The lane around a pipeline (the `Card` with the workflow's header and controls): `surface-lane`
 * (tokens.css) — the card's white in light, a step darker in dark, still above the dotted canvas.
 */
export const pipelineLaneSurface = "bg-surface-lane";

/**
 * A pipeline in a lane: flush with the lane card under its header, 2px in from the card's edge, so
 * the lane shows round the canvas as a hairline only; its corners follow the card's
 * (its radius less the 2px). `w-auto`: the stepper's `w-full` plus the margins would push it 4px
 * past the card's right edge. Put it on `Pipeline` in a `CardContent className="p-0"`.
 */
export const pipelineInLane =
  "m-0.5 w-auto rounded-[calc(var(--radius-xl)-2px)]";

/**
 * A step's indicator in the tone of the time its stage took or has run. A done stage's check is a
 * tint of the time's colour with the colour as text (as the time badge, `Badge color`: 4.5:1). The
 * current stage's number is filled in the colour, toned as the card's arc beside it reads, its
 * digit medium (CMP-08: the current entry's weight): white on a shaded fill in light, dark on a
 * dimmed fill in dark, 4.5:1 on every tone (the light yellow shaded further).
 */
export function pipelineStepTone(minutes: number): string {
  const tone = pipelineTimeTone(minutes);
  // Written out whole: Tailwind builds only the classes it finds as literals in the source.
  return [
    pipelineTimeColor[tone],
    "data-[state=completed]:bg-[color:color-mix(in_oklab,var(--pipeline-time)_22%,var(--color-surface-container-lowest))]",
    "data-[state=completed]:text-[color:color-mix(in_oklab,var(--pipeline-time)_45%,var(--color-on-surface))]",
    // The light yellow needs more shade under a white digit than the other tones.
    tone === "warning"
      ? "data-[state=active]:bg-[color:color-mix(in_oklab,var(--pipeline-time)_55%,var(--color-on-surface))]"
      : "data-[state=active]:bg-[color:color-mix(in_oklab,var(--pipeline-time)_80%,var(--color-on-surface))]",
    "in-data-[theme=dark]:data-[state=active]:bg-[color:color-mix(in_oklab,var(--pipeline-time)_88%,var(--color-surface-container-lowest))]",
    "data-[state=active]:font-medium data-[state=active]:text-surface-container-lowest in-data-[theme=dark]:data-[state=active]:text-surface",
  ].join(" ");
}
