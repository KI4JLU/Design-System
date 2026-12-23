import {
  Children,
  Fragment,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { Check, Clock } from "lucide-react";
import { cn } from "../lib/utils";
import { Badge } from "./badge";
import { Eyebrow } from "./eyebrow";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemTitle,
} from "./item";
import { dotCanvas } from "./kanban-variants";
import {
  pipelineStepTone,
  pipelineTimeColor,
  pipelineTimeTone,
} from "./pipeline-variants";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperDescription,
} from "./stepper";

/*
 * Pipeline (DS composition, 0.147.0): one workflow's stages in order, each with the cards it holds.
 * The system moves the cards; the view shows where each one is, which card is at work and for how
 * long. Built on the imported ReUI `Stepper` (the track: done stages a check, the current one its
 * spinner) and `Item` (the cards), on the dotted canvas `KanbanBoard` stands on. No shadcn registry
 * has a pipeline; the stepper is the premade part (CMP-04).
 *
 * The stages are children, as many as the workflow has, each with its own label; a stage's column
 * holds its step, its label and its cards, so a step is always in line with its cards.
 */

interface StageContextValue {
  /** 1-based, as the stepper counts. */
  step: number;
  last: boolean;
  /** The stage the workflow is at (`aria-current`). */
  current: boolean;
  /** One card in the whole pipeline: the steps tell their times. */
  single: boolean;
}

const StageContext = createContext<StageContextValue | null>(null);

/**
 * The elements among `children`, in order, also out of fragments a caller grouped them in. Each
 * keeps its key path through the fragments, so cards in two fragments never share a key.
 */
function elementsOf(children: ReactNode, path = ""): ReactElement[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    if (child.type === Fragment)
      return elementsOf(child.props.children, `${path}${child.key}/`);
    return [path ? cloneElement(child, { key: `${path}${child.key}` }) : child];
  });
}

const stagesOf = (children: ReactNode) =>
  elementsOf(children) as ReactElement<PipelineStageProps>[];

function useStage(part: string) {
  const ctx = useContext(StageContext);
  if (!ctx) throw new Error(`${part} must be used within Pipeline`);
  return ctx;
}

interface PipelineProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue"
> {
  /**
   * The `value` of the stage the workflow is at, in a single-card lane: the stages before it are
   * done (a check). With more than one card in the pipeline no stage is current and none is done:
   * the cards show where the work is.
   */
  current?: string;
  /** `dots` (default): the dotted canvas. `none`: bare, for a pipeline inside a surface of its own. */
  background?: "dots" | "none";
  /** `PipelineStage`s, in order. */
  children: ReactNode;
}

/**
 * The pipeline: a row of `PipelineStage`s, one column each, as many as the workflow has. Too many to
 * fit, the row scrolls sideways; a column never gets narrower than 12rem.
 */
function Pipeline({
  current,
  background = "dots",
  className,
  children,
  "aria-label": ariaLabel = "Stages",
  ...props
}: PipelineProps) {
  const stages = stagesOf(children);
  // Only a single-card lane has a place in the workflow; with several cards, none is current.
  const cards = stages.reduce(
    (n, stage) => n + elementsOf(stage.props.children).length,
    0,
  );
  const index =
    cards > 1 ? -1 : stages.findIndex((stage) => stage.props.value === current);

  return (
    <Stepper
      value={index + 1}
      indicators={{ completed: <Check aria-hidden className="size-3.5" /> }}
      // No step is a tab to choose: the system moves the cards, the track only shows where they are.
      // A group has no orientation (the layout reads `data-orientation`).
      role="group"
      aria-orientation={undefined}
      aria-label={ariaLabel}
      // Focusable, so the keyboard can scroll a row too wide for the view (Safari does not).
      tabIndex={0}
      data-slot="pipeline"
      data-background={background}
      className={cn(
        "overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
        background === "dots" && dotCanvas,
        className,
      )}
      {...props}
    >
      {/* A read-only track, not navigation: no landmark (the group names it). */}
      <StepperNav
        role="none"
        className="grid auto-cols-[minmax(12rem,1fr)] grid-flow-col gap-3"
      >
        {stages.map((stage, i) => (
          <StageContext.Provider
            // The value, not the element's key: stages out of fragments can share a key.
            key={stage.props.value}
            value={{
              step: i + 1,
              last: i === stages.length - 1,
              current: i === index,
              single: cards <= 1,
            }}
          >
            {stage}
          </StageContext.Provider>
        ))}
      </StepperNav>
    </Stepper>
  );
}

interface PipelineStageProps extends Omit<ComponentProps<"div">, "children"> {
  /** The stage's id, as `Pipeline current` names it. */
  value: string;
  /** The stage's name, under its step (an h3). */
  label: ReactNode;
  /**
   * The time in the stage, on its label's line: how long a done stage took, how long the current one
   * has run ("1 min 46 s"). Shown in a single-card lane only; with several cards their own times
   * tell it.
   */
  time?: ReactNode;
  /** The time in the stage in minutes: its check or number takes the time's colour (`pipelineTimeTone`). */
  minutes?: number;
  /** The `PipelineCard`s in the stage, the first to arrive first; they stack. None: the column stays empty. */
  children?: ReactNode;
}

/** A stage: its step on the track, its label, and the cards it holds, stacked. */
function PipelineStage({
  value,
  label,
  time,
  minutes,
  className,
  children,
  ...props
}: PipelineStageProps) {
  const { step, last, current, single } = useStage("PipelineStage");
  // One list item per card, also for cards a caller grouped in a fragment.
  const cards = elementsOf(children);

  return (
    <StepperItem
      step={step}
      aria-current={current ? "step" : undefined}
      data-slot="pipeline-stage"
      data-value={value}
      className={cn(
        // A column (the stepper lays a horizontal item out as a row): step, label, cards.
        "min-w-0 items-stretch justify-start gap-2 group-data-[orientation=horizontal]/stepper-nav:flex-col",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <StepperIndicator
          className={
            single && minutes != null ? pipelineStepTone(minutes) : undefined
          }
        >
          {step}
        </StepperIndicator>
        {!last && <StepperSeparator />}
      </div>
      {/* One line: the stage's name, then its time (a long name gives way; the time stays whole). */}
      <div className="flex min-w-0 items-baseline gap-2">
        <StepperTitle className="min-w-0 truncate leading-5">
          {label}
        </StepperTitle>
        {single && time != null && (
          <StepperDescription className="shrink-0">{time}</StepperDescription>
        )}
      </div>
      {cards.length > 0 && (
        <ul
          aria-label={typeof label === "string" ? label : undefined}
          className="m-0 mt-2 flex list-none flex-col gap-2 p-0"
        >
          {cards.map((card, i) => (
            <li key={isValidElement(card) && card.key != null ? card.key : i}>
              {card}
            </li>
          ))}
        </ul>
      )}
    </StepperItem>
  );
}

/**
 * The arc: a ring on the card's rounded edge — `width` its border width, the middle masked out —
 * filled with a conic gradient whose start angle turns once a minute (`pipeline-arc`, tokens.css;
 * still with reduced motion). No layer is rotated and none clipped, so the corners stay smooth.
 * Its head is the time's colour, the rest of the ring a quarter of it, so the whole card reads as
 * working; at raised contrast (`medium`, `more`) the rest is 70 %, a coloured frame in place of the
 * tile's outline.
 */
function ArcRing({
  width,
  slot,
}: {
  width: "border" | "border-4";
  slot?: string;
}) {
  return (
    <span
      aria-hidden
      data-slot={slot}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] border-solid border-transparent [mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)]",
        "[--arc-rest:25%] in-data-[contrast=medium]:[--arc-rest:70%] in-data-[contrast=more]:[--arc-rest:70%]",
        "[background:conic-gradient(from_var(--pipeline-arc-angle),color-mix(in_oklch,var(--pipeline-time)_var(--arc-rest),transparent)_0turn,color-mix(in_oklch,var(--pipeline-time)_var(--arc-rest),transparent)_0.5turn,var(--pipeline-time)_0.85turn,var(--pipeline-time)_1turn)_border-box]",
        // 360 steps, a degree each: it moves too slowly to see the steps, and the gradient is
        // painted six times a second instead of every frame.
        "animate-[pipeline-arc_60s_steps(360)_infinite] motion-reduce:animate-none",
        width,
      )}
    />
  );
}

interface PipelineCardProps extends Omit<
  ComponentProps<"div">,
  "title" | "children"
> {
  /** The card's key (`APP-301`), above its title. */
  code?: ReactNode;
  title: ReactNode;
  /** How long the card has been in the workflow, with a clock, in its footer. */
  time?: ReactNode;
  /** More in the footer, before the time: a label `Badge`, an `Avatar`. */
  children?: ReactNode;
  /**
   * The card is being worked on: an arc runs round its 1px ring, slowly (a turn a minute),
   * standing still with reduced motion. Several cards can work at once, in one stage or several.
   */
  working?: boolean;
  /** What a working card says to screen readers. */
  workingLabel?: string;
  /**
   * How long the card has been at work, in minutes. Colours its arc and its time badge alike: blue,
   * then green, yellow, orange from 30 and red from 60 (`pipelineTimeTone`). None: a primary arc and
   * a neutral badge.
   */
  minutes?: number;
}

/**
 * A card in a stage: a muted `Item` tile on the canvas colour, so the dots stop at its edge and its
 * tone is the board's (the muted tile is see-through, made for a column).
 */
function PipelineCard({
  code,
  title,
  time,
  working = false,
  workingLabel = "Working",
  minutes,
  className,
  children,
  ...props
}: PipelineCardProps) {
  const tone = minutes == null ? undefined : pipelineTimeTone(minutes);
  return (
    <div
      data-slot="pipeline-card"
      data-working={working || undefined}
      className={cn(
        "relative rounded-xl bg-surface",
        (working || tone) && pipelineTimeColor[tone ?? "primary"],
        // Forced colours drop the arc's gradient: a system-colour frame keeps a working card apart.
        working &&
          "forced-colors:outline forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[color:Highlight]",
        className,
      )}
      {...props}
    >
      {working && (
        <>
          {/* The glow: the same ring, wider and blurred, as the hairline's halo on a topic card
              (`CardHairline`: `--card-rule-glow-blur`, `--card-rule-glow-strength`, stronger in
              dark mode). The outer mask keeps it inside the card's rounded edge, so the light
              falls inwards only; none with reduced colours. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] [mask:linear-gradient(#000_0_0)] in-data-[colors=reduced]:hidden"
          >
            <span
              data-slot="pipeline-card-glow"
              className="absolute inset-0 rounded-[inherit] opacity-(--card-rule-glow-strength) blur-(--card-rule-glow-blur)"
            >
              <ArcRing width="border-4" />
            </span>
          </span>
          <span className="sr-only">{workingLabel}</span>
        </>
      )}
      <Item size="compact" variant="muted" className="relative">
        <ItemContent>
          {code != null && <ItemDescription>{code}</ItemDescription>}
          <ItemTitle>{title}</ItemTitle>
        </ItemContent>
        {(children != null || time != null) && (
          <ItemFooter className="flex-wrap justify-start">
            {children}
            {time != null && (
              <Badge color={tone && "var(--pipeline-time)"} data-tone={tone}>
                <Clock aria-hidden /> {time}
              </Badge>
            )}
          </ItemFooter>
        )}
      </Item>
      {/* The line over the tile, so it also covers the outline a muted tile takes at raised
          contrast (`data-contrast` `medium`, `more`). */}
      {working && <ArcRing width="border" slot="pipeline-card-arc" />}
    </div>
  );
}

/* ---- PipelineLanes: one lane per card ---- */

interface LanesContextValue {
  stages: readonly PipelineLaneStage[];
}

const LanesContext = createContext<LanesContextValue | null>(null);

/** A stage of the lanes: its id and its name, once over all the lanes. */
interface PipelineLaneStage {
  value: string;
  /** Text only: it stands once, visible, and again in every lane for screen readers. */
  label: string;
}

/** The lanes' shared columns: one per stage, at least 12rem, the same in the head and every lane. */
const laneColumns = "grid auto-cols-[minmax(12rem,1fr)] grid-flow-col gap-3";

interface PipelineLanesProps extends Omit<ComponentProps<"div">, "children"> {
  /** The workflow's stages, in order, as many as it has. Their names stand once, over the lanes. */
  stages: readonly PipelineLaneStage[];
  /** `dots` (default): the dotted canvas. `none`: bare, for lanes inside a surface of their own. */
  background?: "dots" | "none";
  /** `PipelineLane`s, one per card in the workflow. */
  children: ReactNode;
}

/**
 * Pipeline lanes (DS composition, 0.148.0): several cards running through a workflow's stages in
 * parallel, one lane each — a swimlane per agent or worker. The stages' names stand once, over
 * the lanes, and every lane keeps the same columns, so a stage is one column down the view. Each
 * lane is a single-card track: the stages its card has done show a check and how long each took,
 * the one it is in its number, its time and the card itself, the ones ahead their number. Too
 * many stages to fit, the lanes scroll sideways together.
 */
function PipelineLanes({
  stages,
  background = "dots",
  className,
  children,
  "aria-label": ariaLabel = "Lanes",
  ...props
}: PipelineLanesProps) {
  return (
    <LanesContext.Provider value={{ stages }}>
      <div
        data-slot="pipeline-lanes"
        data-background={background}
        role="group"
        aria-label={ariaLabel}
        // Focusable, so the keyboard can scroll lanes too wide for the view (Safari does not).
        tabIndex={0}
        className={cn(
          "overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
          background === "dots" && dotCanvas,
          className,
        )}
        {...props}
      >
        {/* The head and the lanes share one width, all their columns' (at least the view's): a
            lane's divider runs to the last column, and its pinned label has the whole track to
            travel along. */}
        <div className="flex w-max min-w-full flex-col gap-4">
          {/* The stages' names, once, over the lanes' columns (each lane names its own steps for
            screen readers). */}
          <div
            data-slot="pipeline-lanes-head"
            aria-hidden
            className={laneColumns}
          >
            {stages.map((stage) => (
              <p
                key={stage.value}
                className="m-0 truncate text-sm leading-5 font-medium text-on-surface"
              >
                {stage.label}
              </p>
            ))}
          </div>
          {children}
        </div>
      </div>
    </LanesContext.Provider>
  );
}

interface PipelineLaneProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** Who runs the lane ("Agent 1"): over its steps, its heading (an h3) and its name. */
  label: string;
  /** The `value` of the stage its card is in. The stages before it are done; none given, none is. */
  current?: string;
  /** How long each stage took, or has run (the current one), by the stage's `value`. */
  times?: Partial<Record<string, ReactNode>>;
  /** The same in minutes: each stage's check or number takes the time's colour (`pipelineTimeTone`). */
  minutes?: Partial<Record<string, number>>;
  /** The lane's card, a `PipelineCard`; it stands in the current stage's column. */
  children?: ReactNode;
}

/**
 * One lane: its label over its steps, the steps on the lanes' columns, and its card in the stage it
 * is in. Lanes after the first are divided from the one above by a hairline.
 */
function PipelineLane({
  label,
  current,
  times = {},
  minutes = {},
  className,
  children,
  ...props
}: PipelineLaneProps) {
  const ctx = useContext(LanesContext);
  if (!ctx) throw new Error("PipelineLane must be used within PipelineLanes");
  const { stages } = ctx;
  const index = stages.findIndex((stage) => stage.value === current);

  return (
    <section
      aria-label={label}
      data-slot="pipeline-lane"
      className={cn(
        "flex flex-col gap-2 [[data-slot=pipeline-lane]+&]:border-t [[data-slot=pipeline-lane]+&]:border-outline-variant [[data-slot=pipeline-lane]+&]:pt-3",
        className,
      )}
      {...props}
    >
      {/* Over its steps, not in a column of its own: the stages keep the lanes' full width. */}
      {/* Pinned to the start while the lanes scroll sideways, so a card's agent stays in view. */}
      <Eyebrow tone="muted" asChild>
        <h3 className="sticky start-0 w-fit">{label}</h3>
      </Eyebrow>
      <Stepper
        value={index + 1}
        indicators={{ completed: <Check aria-hidden className="size-3.5" /> }}
        role="group"
        aria-orientation={undefined}
        aria-label={`${label}: stages`}
      >
        {/* A read-only track, not navigation: no landmark (the lane's region names it). */}
        <StepperNav role="none" className={laneColumns}>
          {stages.map((stage, i) => (
            <StepperItem
              key={stage.value}
              step={i + 1}
              aria-current={i === index ? "step" : undefined}
              data-value={stage.value}
              className="min-w-0 items-stretch justify-start gap-2 group-data-[orientation=horizontal]/stepper-nav:flex-col"
            >
              {/* The stage's name for screen readers, first, so its time and card follow it; the
                  visible one stands once, over the lanes. */}
              <StepperTitle className="sr-only">{stage.label}</StepperTitle>
              <div className="flex min-w-0 items-center gap-2">
                <StepperIndicator
                  className={
                    Object.hasOwn(minutes, stage.value) &&
                    minutes[stage.value] != null
                      ? pipelineStepTone(minutes[stage.value]!)
                      : undefined
                  }
                >
                  {i + 1}
                </StepperIndicator>
                {/* Own entries only: a stage named like an Object member is not a time. A long time
                    wraps in its column; the number keeps its size. */}
                {Object.hasOwn(times, stage.value) &&
                  times[stage.value] != null && (
                    <StepperDescription className="min-w-0">
                      {times[stage.value]}
                    </StepperDescription>
                  )}
                {i < stages.length - 1 && <StepperSeparator />}
              </div>
              {i === index && children}
            </StepperItem>
          ))}
        </StepperNav>
      </Stepper>
    </section>
  );
}

export {
  PipelineLanes,
  PipelineLane,
  type PipelineLanesProps,
  type PipelineLaneProps,
  type PipelineLaneStage,
  Pipeline,
  PipelineStage,
  PipelineCard,
  type PipelineProps,
  type PipelineStageProps,
  type PipelineCardProps,
};
