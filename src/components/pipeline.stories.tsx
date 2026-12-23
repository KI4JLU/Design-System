import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, within } from "storybook/test";
import { Check } from "lucide-react";
import { Badge } from "./badge";
import { Button } from "./button";
import {
  Card,
  CardContent,
  CardHeader,
  CardMeta,
  CardStrip,
  CardTitle,
} from "./card";
import { Eyebrow } from "./eyebrow";
import {
  Pipeline,
  PipelineCard,
  PipelineLane,
  PipelineLanes,
  PipelineStage,
} from "./pipeline";
import {
  pipelineInLane,
  pipelineLaneSurface,
  pipelineStepTone,
  pipelineTimeColor,
  type PipelineTimeTone,
} from "./pipeline-variants";
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
} from "./stepper";

/**
 * A pipeline: one workflow's stages in order, as many as it has, each with its own label and the
 * cards it holds — stacked when it holds more than one. The system moves the cards; the view shows
 * where each one is, which card is at work and for how long: an arc runs slowly round a working
 * card, in a colour that goes from blue to red as its time grows.
 *
 * `Pipeline` is the track view on the dotted canvas (`PipelineStage` per stage, `PipelineCard` per
 * card). `PipelineLanes` runs several cards in parallel, one lane each (**Lanes**). In the info
 * sidebar of an opened card, the same stages run as a vertical `Stepper`
 * (**In a card**).
 */
const meta = {
  title: "Components/Data Display/Pipeline",
  component: Pipeline,
  subcomponents: { PipelineStage, PipelineCard, PipelineLanes, PipelineLane },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Pipeline>;

export default meta;
type Story = StoryObj;

const stages = [
  { value: "qualify", label: "Qualify" },
  { value: "build", label: "Build" },
  { value: "review", label: "Review" },
  { value: "deliver", label: "Deliver" },
];

const feature = (
  <Badge dot color="var(--color-category-3)">
    Feature
  </Badge>
);

/**
 * The lane: the workflow's name, state, facts and controls in a strip over its pipeline. No current
 * step among the facts: the cards show where the work is, and several can be at work at once.
 */
function Lane({
  name = "Release pipeline",
  children,
}: {
  name?: string;
  children: ReactNode;
}) {
  return (
    <Card className={pipelineLaneSurface}>
      {/* The head is a compact strip, no hairline (the canvas's edge divides): the name, state and facts at the start, the
          controls at the end, centred on them. */}
      <CardStrip
        divider="none"
        size="sm"
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle size="sm" asChild>
              <h2>{name}</h2>
            </CardTitle>
            <Badge dot tone="success">
              running
            </Badge>
          </div>
          <CardMeta>
            <span>done 0</span>
            <span aria-hidden>·</span>
            <span>since Dec 22, 4:51 PM</span>
          </CardMeta>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled>
            Start
          </Button>
          <Button size="sm" variant="outline">
            Stop after card
          </Button>
          <Button size="sm" variant="destructive-tonal">
            Stop now
          </Button>
        </div>
      </CardStrip>
      {/* The canvas flush under the header, a hairline of the lane round it (pipelineInLane). */}
      <CardContent className="p-0">{children}</CardContent>
    </Card>
  );
}

/** Each stage is a column: its indicator starts where the column — and so its cards — start, its label below. */
async function expectStepsInLine(canvasElement: HTMLElement) {
  const stageEls = Array.from(
    canvasElement.querySelectorAll<HTMLElement>("[data-slot=pipeline-stage]"),
  );
  await expect(
    stageEls.map((el) =>
      Math.round(
        el
          .querySelector("[data-slot=stepper-indicator]")!
          .getBoundingClientRect().left,
      ),
    ),
  ).toEqual(stageEls.map((el) => Math.round(el.getBoundingClientRect().left)));
}

/** How long each stage took, or has run, in the single-card Track. */
const trackTimes: Record<string, string> = {
  qualify: "1 min 46 s",
  build: "4 min 14 s",
};
/** The same in minutes: the steps' checks and numbers take the time's colour. */
const trackMinutes: Record<string, number> = { qualify: 1.8, build: 4.2 };

/**
 * The pipeline view: one card, in Build, at work for 6 minutes; Qualify is done. In a single-card
 * lane each step tells its time: how long a done stage took, how long the current one has run.
 */
export const Track: Story = {
  render: () => (
    <Lane>
      <Pipeline className={pipelineInLane} current="build">
        {stages.map((stage) => (
          <PipelineStage
            key={stage.value}
            {...stage}
            time={trackTimes[stage.value]}
            minutes={trackMinutes[stage.value]}
          >
            {stage.value === "build" && (
              <PipelineCard
                code="APP-301"
                title="Lock the entry grid inside the work step, not after it"
                time="6 min"
                minutes={6}
                working
              >
                {feature}
              </PipelineCard>
            )}
          </PipelineStage>
        ))}
      </Pipeline>
    </Lane>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Qualify", "Build", "Review", "Deliver"]);
    const current = canvasElement.querySelector<HTMLElement>(
      "[aria-current=step]",
    )!;
    await expect(current).toHaveAttribute("data-value", "build");
    // No spinner on the step: it shows its number; the card shows the work.
    await expect(current).not.toHaveAttribute("data-loading");
    await expect(
      current.querySelector("[data-slot=stepper-indicator]"),
    ).toHaveTextContent("2");
    await expect(
      canvasElement.querySelector("[data-value=qualify]"),
    ).toHaveAttribute("data-state", "completed");
    // Each step tells its time in the stage.
    await expect(
      canvasElement.querySelector("[data-value=qualify]"),
    ).toHaveTextContent("1 min 46 s");
    await expect(current).toHaveTextContent("4 min 14 s");
    await expectStepsInLine(canvasElement);
  },
};

/** Done stages show a check; the others, the current one too, their number. */
const indicators = {
  completed: <Check aria-hidden className="size-3.5" />,
};

/** The opened card is in Build (step 2). */
const inCardStep = 2;

/** Where the opened card stands in its workflow: a stage's state, or how long it took. */
const progress: Record<string, string> = {
  qualify: "done in 9 min",
  build: "working · 22 min",
  review: "next",
  deliver: "—",
};
/** The same times in minutes: the done and the current stage's step take the time's colour. */
const progressMinutes: Record<string, number> = { qualify: 9, build: 22 };

/**
 * In a card: the pipeline as a vertical track in the info sidebar of an opened card — where this
 * card stands, done stages with how long they took, the current one with its time; their steps
 * take the time's colour, as in the track (`pipelineStepTone`).
 */
export const InCard: Story = {
  name: "In a card",
  render: () => (
    <Card className="grid max-w-4xl grid-cols-[1fr_18rem]">
      <div>
        <CardHeader>
          <CardMeta>APP-301</CardMeta>
          <CardTitle size="sm" asChild>
            <h2>Lock the entry grid inside the work step, not after it</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="m-0 text-sm text-on-surface-variant">
            The grid is claimed after the step's tick, so a second worker can
            take an entry the first one is still walking. Claim it inside the
            step instead.
          </p>
        </CardContent>
      </div>
      <aside aria-label="Pipeline" className="border-l border-outline-variant">
        <CardHeader className="gap-1">
          <Eyebrow tone="muted">Pipeline</Eyebrow>
          <div className="flex flex-wrap items-center gap-2">
            {/* Not a heading: the stages below are the sidebar's headings (StepperTitle, h3). */}
            <CardTitle size="sm">Release pipeline</CardTitle>
            <Badge dot tone="success">
              running
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Stepper
            value={inCardStep}
            orientation="vertical"
            indicators={indicators}
            role="group"
            aria-label="Stages"
          >
            <StepperNav>
              {stages.map((stage, i) => (
                <StepperItem
                  key={stage.value}
                  step={i + 1}
                  aria-current={i + 1 === inCardStep ? "step" : undefined}
                  className="items-start"
                >
                  <div className="grid w-full grid-cols-[auto_1fr] gap-x-3">
                    <div className="flex flex-col items-center">
                      <StepperIndicator
                        className={
                          progressMinutes[stage.value] != null
                            ? pipelineStepTone(progressMinutes[stage.value]!)
                            : undefined
                        }
                      >
                        {i + 1}
                      </StepperIndicator>
                      {i < stages.length - 1 && (
                        <StepperSeparator className="min-h-4 flex-1" />
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 pb-4">
                      <StepperTitle className="leading-6">
                        {stage.label}
                      </StepperTitle>
                      <StepperDescription>
                        {progress[stage.value]}
                      </StepperDescription>
                    </div>
                  </div>
                </StepperItem>
              ))}
            </StepperNav>
          </Stepper>
        </CardContent>
      </aside>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sidebar = canvas.getByRole("complementary", { name: "Pipeline" });
    await expect(
      Array.from(
        sidebar.querySelectorAll("[data-slot=stepper-title]"),
        (h) => h.textContent,
      ),
    ).toEqual(["Qualify", "Build", "Review", "Deliver"]);
    const current = sidebar.querySelector<HTMLElement>("[aria-current=step]")!;
    await expect(current).toHaveTextContent("working · 22 min");
    // The done and the current stage's steps take their time's colour: 9 min green, 22 min yellow.
    const steps = Array.from(
      sidebar.querySelectorAll("[data-slot=stepper-indicator]"),
    );
    await expect(steps[0]!.className).toContain(pipelineTimeColor.success);
    await expect(steps[1]!.className).toContain(pipelineTimeColor.warning);
    await expect(steps[2]!.className).not.toContain("--pipeline-time");
  },
};

/* ---- Lanes: one lane per card ---- */

const laneStages = [
  { value: "planning", label: "Planning" },
  { value: "qualify", label: "Qualify" },
  { value: "build", label: "Build" },
  { value: "review", label: "Review" },
  { value: "deliver", label: "Deliver" },
];

/**
 * Each agent's card: where it is, how long each stage took (`times`, and in minutes for the steps'
 * colours), and its total time — one card in each of the time's colours.
 */
const laneRuns = [
  {
    lane: "Agent 1",
    code: "APP-321",
    title: "Lock the entry grid inside the work step",
    current: "review",
    times: {
      planning: "40 s",
      qualify: "1 min 46 s",
      build: "9 min",
      review: "38 min",
    },
    minutesIn: { planning: 0.7, qualify: 1.8, build: 9, review: 38 },
    time: "49 min",
    minutes: 49,
  },
  {
    lane: "Agent 2",
    code: "APP-322",
    title: "Retry a refused step once before failing the run",
    current: "build",
    times: { planning: "40 s", qualify: "2 min 5 s", build: "11 min" },
    minutesIn: { planning: 0.7, qualify: 2.1, build: 11 },
    time: "14 min",
    minutes: 14,
  },
  {
    lane: "Agent 3",
    code: "APP-323",
    title: "Show the stage's last error on the card",
    current: "qualify",
    times: { planning: "1 min 10 s", qualify: "2 min" },
    minutesIn: { planning: 1.2, qualify: 2 },
    time: "3 min",
    minutes: 3,
  },
  {
    lane: "Agent 4",
    code: "APP-324",
    title: "Export the run log as PDF",
    current: "deliver",
    times: {
      planning: "50 s",
      qualify: "3 min",
      build: "41 min",
      review: "18 min",
      deliver: "9 min",
    },
    minutesIn: { planning: 0.8, qualify: 3, build: 41, review: 18, deliver: 9 },
    time: "1 h 12 min",
    minutes: 72,
  },
  {
    lane: "Agent 5",
    code: "APP-325",
    title: "Check the request has an owner",
    current: "build",
    times: { planning: "30 s", qualify: "6 min", build: "16 min" },
    minutesIn: { planning: 0.5, qualify: 6, build: 16 },
    time: "23 min",
    minutes: 23,
  },
];

/**
 * Lanes: several cards running through the stages in parallel, one lane each, labelled with who
 * runs it (`PipelineLanes`, a `PipelineLane` per agent). The stages' names stand once over the
 * lanes; each lane is a single-card track, so it shows what a shared lane cannot for several cards:
 * the checks of the stages its card has done, how long each took, and the stage it is in, with the
 * card. Every time takes its colour — blue under 5 min, green under 15, yellow under 30, orange
 * under 60, red from 60 —: a card's arc and time badge by its total, a step's check or number by
 * the time in its stage.
 */
export const Lanes: Story = {
  name: "Pipeline lanes",
  render: () => (
    <Lane>
      <PipelineLanes className={pipelineInLane} stages={laneStages}>
        {laneRuns.map((run) => (
          <PipelineLane
            key={run.lane}
            label={run.lane}
            current={run.current}
            times={run.times}
            minutes={run.minutesIn}
          >
            <PipelineCard
              code={run.code}
              title={run.title}
              time={run.time}
              minutes={run.minutes}
              working
            />
          </PipelineLane>
        ))}
      </PipelineLanes>
    </Lane>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lanes = canvas.getAllByRole("region");
    await expect(lanes.map((lane) => lane.getAttribute("aria-label"))).toEqual([
      "Agent 1",
      "Agent 2",
      "Agent 3",
      "Agent 4",
      "Agent 5",
    ]);
    for (const [i, lane] of lanes.entries()) {
      const run = laneRuns[i]!;
      // The card in its current stage, the stages before it done.
      const current = lane.querySelector<HTMLElement>("[aria-current=step]")!;
      await expect(current).toHaveAttribute("data-value", run.current);
      await expect(within(current).getByText(run.code)).toBeInTheDocument();
      const done = laneStages.findIndex((stage) => stage.value === run.current);
      await expect(
        lane.querySelectorAll("[data-slot=stepper-item][data-state=completed]"),
      ).toHaveLength(done);
    }
    // One column per stage down the view: the head's names and every lane's steps line up.
    const head = Array.from(
      canvasElement.querySelectorAll<HTMLElement>(
        "[data-slot=pipeline-lanes-head] > *",
      ),
      (el) => Math.round(el.getBoundingClientRect().left),
    );
    for (const lane of lanes) {
      await expect(
        Array.from(
          lane.querySelectorAll<HTMLElement>("[data-slot=stepper-indicator]"),
          (el) => Math.round(el.getBoundingClientRect().left),
        ),
      ).toEqual(head);
    }
    // Each card's arc and time badge share its total's tone: here one card in each colour.
    const cards = Array.from(
      canvasElement.querySelectorAll<HTMLElement>(
        "[data-slot=pipeline-card][data-working]",
      ),
    );
    await expect(
      cards.map((c) =>
        c.querySelector("[data-tone]")!.getAttribute("data-tone"),
      ),
    ).toEqual(["caution", "success", "info", "error", "warning"]);
    const motion = window.matchMedia(
      "(prefers-reduced-motion: no-preference)",
    ).matches;
    for (const card of cards) {
      const tone = card
        .querySelector("[data-tone]")!
        .getAttribute("data-tone") as PipelineTimeTone;
      await expect(card.className).toContain(pipelineTimeColor[tone]);
      // A turn a minute; standing still when the system asks for reduced motion.
      const arc = card.querySelector<HTMLElement>(
        "[data-slot=pipeline-card-arc]",
      )!;
      await expect(getComputedStyle(arc).animationName).toBe(
        motion ? "pipeline-arc" : "none",
      );
      if (motion) {
        await expect(getComputedStyle(arc).animationDuration).toBe("60s");
        // In degree steps: the gradient is repainted six times a second, not every frame.
        await expect(getComputedStyle(arc).animationTimingFunction).toContain(
          "steps(360",
        );
      }
      // The hairline's glow: the ring blurred and faint, as on a topic card.
      const glow = card.querySelector<HTMLElement>(
        "[data-slot=pipeline-card-glow]",
      )!;
      await expect(getComputedStyle(glow).filter).toMatch(/^blur\(/);
      await expect(Number(getComputedStyle(glow).opacity)).toBeLessThan(1);
    }
    await expect(cards[0]).toHaveTextContent("Working");
    // The lanes are regions, not navigation: no step track is a landmark.
    await expect(canvas.queryAllByRole("navigation")).toHaveLength(0);
    // On a view narrower than two columns, scrolled to the end, each lane's label stays at the
    // start of the view and the lane's divider runs to the last column.
    const root = canvasElement.querySelector<HTMLElement>(
      "[data-slot=pipeline-lanes]",
    )!;
    root.style.width = "20rem";
    root.scrollLeft = root.scrollWidth;
    const label = within(lanes[1]!).getByRole("heading", {
      level: 3,
      name: "Agent 2",
    });
    const view = root.getBoundingClientRect();
    await expect(label.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      view.left,
    );
    await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
      view.right,
    );
    const headRight = canvasElement
      .querySelector("[data-slot=pipeline-lanes-head]")!
      .getBoundingClientRect().right;
    await expect(Math.round(lanes[1]!.getBoundingClientRect().right)).toBe(
      Math.round(headRight),
    );
    root.scrollLeft = 0;
    root.style.width = "";
    // Each stage's name comes first in its column, before its time and card.
    for (const item of lanes[0]!.querySelectorAll("[data-slot=stepper-item]")) {
      await expect(item.firstElementChild).toHaveAttribute(
        "data-slot",
        "stepper-title",
      );
    }
    // A step takes the tone of its own time: Agent 4 spent 41 min in Build (orange).
    const build4 = lanes[3]!.querySelector(
      "[data-value=build] [data-slot=stepper-indicator]",
    )!;
    await expect(build4.className).toContain(pipelineTimeColor.caution);
  },
};

/**
 * Test only, not in the sidebar: two cards in one stage stack in its column, the first to arrive on
 * top (the geometry a unit test cannot see).
 */
export const StackedTest: Story = {
  name: "Stacked (test)",
  tags: ["!dev", "!autodocs"],
  render: () => (
    <Pipeline current="build">
      <PipelineStage value="build" label="Build">
        <PipelineCard
          code="APP-302"
          title="Retry a refused step once before failing the run"
          time="1 min"
        />
        <PipelineCard
          code="APP-303"
          title="Show the stage's last error on the card"
          time="20 s"
        />
      </PipelineStage>
      <PipelineStage value="ship" label="Ship" />
    </Pipeline>
  ),
  play: async ({ canvasElement }) => {
    const [first, second] = within(
      within(canvasElement).getByRole("list", { name: "Build" }),
    ).getAllByRole("listitem");
    await expect(first).toHaveTextContent("APP-302");
    await expect(second!.getBoundingClientRect().top).toBeGreaterThan(
      first!.getBoundingClientRect().bottom,
    );
  },
};

/** The stories in the sidebar: the single-card track, the lanes, the opened card. */
export const __namedExportsOrder = ["Track", "Lanes", "InCard", "StackedTest"];
