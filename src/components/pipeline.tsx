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
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemTitle,
} from "./item";
import { dotCanvas } from "./kanban-variants";
import { pipelineTimeColor, pipelineTimeTone } from "./pipeline-variants";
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
      role="group"
      aria-label={ariaLabel}
      data-slot="pipeline"
      data-background={background}
      className={cn(
        "overflow-x-auto",
        background === "dots" && dotCanvas,
        className,
      )}
      {...props}
    >
      <StepperNav className="grid auto-cols-[minmax(12rem,1fr)] grid-flow-col gap-3">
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
  /** The `PipelineCard`s in the stage, the first to arrive first; they stack. None: the column stays empty. */
  children?: ReactNode;
}

/** A stage: its step on the track, its label, and the cards it holds, stacked. */
function PipelineStage({
  value,
  label,
  time,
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
        <StepperIndicator>{step}</StepperIndicator>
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
 * The arc: a conic gradient on a square as wide as the card's width and height together (more
 * than its diagonal, so it covers a tall card too, at any angle), turned about the card's
 * centre once a minute (standing still with reduced motion), seen only through a ring at the card's
 * edge — `width` is the ring's padding, cut out of the middle by a mask. Its head is the time's
 * colour, the rest of the ring a quarter of it, so the whole card reads as working; at raised
 * contrast (`medium`, `more`) the rest is 70 %, a coloured frame in place of the tile's outline.
 */
function ArcRing({ width, slot }: { width: "p-px" | "p-1"; slot?: string }) {
  return (
    <span
      aria-hidden
      data-slot={slot}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] [container-type:size] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
        width,
      )}
    >
      <span
        data-slot={slot && `${slot}-spin`}
        className="absolute top-1/2 left-1/2 aspect-square w-[calc(100cqw+100cqh)] -translate-x-1/2 -translate-y-1/2 animate-[spin_60s_linear_infinite] [--arc-rest:25%] in-data-[contrast=medium]:[--arc-rest:70%] in-data-[contrast=more]:[--arc-rest:70%] bg-[conic-gradient(color-mix(in_oklch,var(--pipeline-time)_var(--arc-rest),transparent)_0turn,color-mix(in_oklch,var(--pipeline-time)_var(--arc-rest),transparent)_0.5turn,var(--pipeline-time)_0.85turn,var(--pipeline-time)_1turn)] motion-reduce:animate-none"
      />
    </span>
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
        working && "overflow-hidden",
        // Forced colours drop the arc's gradient: a system-colour frame keeps a working card apart.
        working &&
          "forced-colors:outline forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[color:Highlight]",
        className,
      )}
      {...props}
    >
      {working && (
        <>
          {/* The glow: the same ring, blurred, as the hairline's halo on a topic card
              (`CardHairline`: `--card-rule-glow-blur`, `--card-rule-glow-strength`, stronger in
              dark mode). The card clips it, so the light falls inwards only; none with reduced
              colours. */}
          <span
            aria-hidden
            data-slot="pipeline-card-glow"
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-(--card-rule-glow-strength) blur-(--card-rule-glow-blur) in-data-[colors=reduced]:hidden"
          >
            <ArcRing width="p-1" />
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
      {working && <ArcRing width="p-px" slot="pipeline-card-arc" />}
    </div>
  );
}

export {
  Pipeline,
  PipelineStage,
  PipelineCard,
  type PipelineProps,
  type PipelineStageProps,
  type PipelineCardProps,
};
