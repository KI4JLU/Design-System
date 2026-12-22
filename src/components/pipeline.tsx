import {
  Children,
  Fragment,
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
import { Spinner } from "./spinner";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
} from "./stepper";

/*
 * Pipeline (DS composition, 0.147.0): one workflow's stages in order, each with the cards it holds.
 * The system moves the cards; the view shows where each one is, which stage is working and for how
 * long. Built on the imported ReUI `Stepper` (the track: done stages a check, the working one a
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
  /** The stage the workflow is at (`aria-current`), working or not. */
  current: boolean;
  /** The current stage, working: its step shows a spinner. */
  working: boolean;
}

const StageContext = createContext<StageContextValue | null>(null);

/** The stages, in order, also out of fragments a caller grouped them in. */
function stagesOf(children: ReactNode): ReactElement<PipelineStageProps>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    if (child.type === Fragment) return stagesOf(child.props.children);
    return [child as ReactElement<PipelineStageProps>];
  });
}

function useStage(part: string) {
  const ctx = useContext(StageContext);
  if (!ctx) throw new Error(`${part} must be used within Pipeline`);
  return ctx;
}

interface PipelineProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue"
> {
  /** The `value` of the stage the workflow is at. Stages before it are done; none given, none is. */
  current?: string;
  /** Whether the current stage is working (a spinner) or waits (its number). Default: working. */
  working?: boolean;
  /** The spinner's name for screen readers. */
  workingLabel?: string;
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
  working = true,
  workingLabel = "Working",
  background = "dots",
  className,
  children,
  "aria-label": ariaLabel = "Stages",
  ...props
}: PipelineProps) {
  const stages = stagesOf(children);
  const index = stages.findIndex((stage) => stage.props.value === current);

  return (
    <Stepper
      value={index + 1}
      indicators={{
        completed: <Check aria-hidden className="size-3.5" />,
        loading: <Spinner size="sm" label={workingLabel} />,
      }}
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
              working: i === index && working,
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
  /** The `PipelineCard`s in the stage, the first to arrive first; they stack. None: the column stays empty. */
  children?: ReactNode;
}

/** A stage: its step on the track, its label, and the cards it holds, stacked. */
function PipelineStage({
  value,
  label,
  className,
  children,
  ...props
}: PipelineStageProps) {
  const { step, last, current, working } = useStage("PipelineStage");
  const cards = Children.toArray(children);

  return (
    <StepperItem
      step={step}
      loading={working}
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
      <StepperTitle className="leading-5">{label}</StepperTitle>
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
}

/**
 * A card in a stage: a muted `Item` tile on the canvas colour, so the dots stop at its edge and its
 * tone is the board's (the muted tile is see-through, made for a column).
 */
function PipelineCard({
  code,
  title,
  time,
  className,
  children,
  ...props
}: PipelineCardProps) {
  return (
    <div
      data-slot="pipeline-card"
      className={cn("rounded-xl bg-surface", className)}
      {...props}
    >
      <Item size="compact" variant="muted">
        <ItemContent>
          {code != null && <ItemDescription>{code}</ItemDescription>}
          <ItemTitle>{title}</ItemTitle>
        </ItemContent>
        {(children != null || time != null) && (
          <ItemFooter className="flex-wrap justify-start">
            {children}
            {time != null && (
              <Badge>
                <Clock aria-hidden /> {time}
              </Badge>
            )}
          </ItemFooter>
        )}
      </Item>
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
