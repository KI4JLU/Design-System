import { Fragment } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pipeline, PipelineCard, PipelineStage } from "./pipeline";

function stagesOf(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>("[data-slot=pipeline-stage]"),
  );
}

describe("Pipeline", () => {
  it("takes any number of stages with their own labels", () => {
    const { container } = render(
      <Pipeline>
        {["Intake", "Draft", "Fact check", "Legal", "Translate"].map(
          (label) => (
            <PipelineStage key={label} value={label} label={label} />
          ),
        )}
      </Pipeline>,
    );
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Intake", "Draft", "Fact check", "Legal", "Translate"]);
    expect(
      stagesOf(container).map(
        (s) => s.querySelector("[data-slot=stepper-indicator]")!.textContent,
      ),
    ).toEqual(["1", "2", "3", "4", "5"]);
    // The last stage has no separator running on.
    expect(
      stagesOf(container)
        .at(-1)!
        .querySelector("[data-slot=stepper-separator]"),
    ).toBeNull();
  });

  it("marks the stages before the current one done and the current one current, by its number", () => {
    const { container } = render(
      <Pipeline current="b">
        <PipelineStage value="a" label="A" />
        <PipelineStage value="b" label="B" />
        <PipelineStage value="c" label="C" />
      </Pipeline>,
    );
    expect(stagesOf(container).map((s) => s.dataset.state)).toEqual([
      "completed",
      "active",
      "inactive",
    ]);
    const current = container.querySelector<HTMLElement>(
      "[aria-current=step]",
    )!;
    expect(current).toHaveAttribute("data-value", "b");
    // No spinner on a step: the cards show the work.
    expect(screen.queryByRole("status")).toBeNull();
    expect(
      current.querySelector("[data-slot=stepper-indicator]"),
    ).toHaveTextContent("2");
  });

  it("marks no stage done or current with more than one card in the pipeline", () => {
    const { container } = render(
      <Pipeline current="c">
        <PipelineStage value="a" label="A">
          <PipelineCard title="One" working />
        </PipelineStage>
        <PipelineStage value="b" label="B" />
        <PipelineStage value="c" label="C">
          <PipelineCard title="Two" working />
        </PipelineStage>
      </Pipeline>,
    );
    expect(stagesOf(container).map((s) => s.dataset.state)).toEqual([
      "inactive",
      "inactive",
      "inactive",
    ]);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });

  it("counts cards grouped in a fragment one by one, and lists each", () => {
    const { container } = render(
      <Pipeline current="a">
        <PipelineStage value="a" label="Qualify">
          <>
            <PipelineCard title="One" />
            <PipelineCard title="Two" />
          </>
        </PipelineStage>
      </Pipeline>,
    );
    expect(container.querySelector("[aria-current]")).toBeNull();
    expect(
      screen.getByRole("list", { name: "Qualify" }).querySelectorAll("li"),
    ).toHaveLength(2);
  });

  it("keeps cards from two fragments apart, by their key paths", () => {
    render(
      <Pipeline>
        <PipelineStage value="a" label="Qualify">
          <Fragment key="x">
            <PipelineCard title="One" />
          </Fragment>
          <Fragment key="y">
            <PipelineCard title="Two" />
          </Fragment>
        </PipelineStage>
      </Pipeline>,
    );
    expect(
      screen.getByRole("list", { name: "Qualify" }).querySelectorAll("li"),
    ).toHaveLength(2);
  });

  it("hides the stages' times once more than one card is in the pipeline", () => {
    render(
      <Pipeline>
        <PipelineStage value="a" label="A" time="1 min 46 s">
          <PipelineCard title="One" />
          <PipelineCard title="Two" />
        </PipelineStage>
      </Pipeline>,
    );
    expect(screen.queryByText("1 min 46 s")).toBeNull();
  });

  it("tells a stage's time under its label", () => {
    render(
      <Pipeline current="a">
        <PipelineStage value="a" label="A" time="1 min 46 s" />
      </Pipeline>,
    );
    expect(screen.getByText("1 min 46 s")).toHaveAttribute(
      "data-slot",
      "stepper-description",
    );
  });

  it("sizes the arc by the card's width and height together, so a tall card has no gap", () => {
    const { container } = render(
      <Pipeline>
        <PipelineStage value="a" label="A">
          <PipelineCard title="One" working />
        </PipelineStage>
      </Pipeline>,
    );
    expect(
      container.querySelector("[data-slot=pipeline-card-arc-spin]"),
    ).toHaveClass("w-[calc(100cqw+100cqh)]");
    expect(
      container.querySelector("[data-slot=pipeline-card-arc]"),
    ).toHaveClass("[container-type:size]");
  });

  it("frames a working card in a system colour under forced colours", () => {
    const { container } = render(
      <Pipeline>
        <PipelineStage value="a" label="A">
          <PipelineCard title="One" working />
        </PipelineStage>
      </Pipeline>,
    );
    expect(container.querySelector("[data-slot=pipeline-card]")).toHaveClass(
      "forced-colors:outline-[color:Highlight]",
    );
  });

  it("marks no stage without a current one", () => {
    const { container } = render(
      <Pipeline>
        <PipelineStage value="a" label="A" />
        <PipelineStage value="b" label="B" />
      </Pipeline>,
    );
    expect(stagesOf(container).map((s) => s.dataset.state)).toEqual([
      "inactive",
      "inactive",
    ]);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });

  it("counts stages grouped in fragments one by one", () => {
    const { container } = render(
      <Pipeline current="c">
        <>
          <PipelineStage value="a" label="A" />
          <PipelineStage value="b" label="B" />
        </>
        <PipelineStage value="c" label="C" />
      </Pipeline>,
    );
    expect(
      stagesOf(container).map(
        (s) => s.querySelector("[data-slot=stepper-indicator]")!.textContent,
      ),
    ).toEqual([expect.any(String), expect.any(String), expect.any(String)]);
    expect(stagesOf(container).map((s) => s.dataset.state)).toEqual([
      "completed",
      "completed",
      "active",
    ]);
    expect(
      stagesOf(container).filter((s) =>
        s.querySelector("[data-slot=stepper-separator]"),
      ),
    ).toHaveLength(2);
  });

  it("stacks a stage's cards in a list named after it, in order", () => {
    render(
      <Pipeline current="a">
        <PipelineStage value="a" label="Qualify">
          <PipelineCard code="APP-1" title="First" time="1 min" />
          <PipelineCard code="APP-2" title="Second" />
        </PipelineStage>
        <PipelineStage value="b" label="Build" />
      </Pipeline>,
    );
    const items = screen
      .getByRole("list", { name: "Qualify" })
      .querySelectorAll("li");
    expect(
      Array.from(
        items,
        (li) => li.querySelector("[data-slot=item-title]")?.textContent,
      ),
    ).toEqual(["First", "Second"]);
    expect(screen.getAllByRole("list")).toHaveLength(1);
    expect(screen.getByText("1 min")).toBeInTheDocument();
  });

  it("runs an arc round a working card, in its time's tone, its time badge alike", () => {
    const { container } = render(
      <Pipeline current="a">
        <PipelineStage value="a" label="A">
          <PipelineCard
            title="Fresh"
            time="2 min"
            minutes={2}
            working
            workingLabel="At work"
          />
          <PipelineCard title="Long" time="45 min" minutes={45} working />
          <PipelineCard title="Over an hour" time="1 h" minutes={60} working />
          <PipelineCard title="Untimed" working />
          <PipelineCard title="Waiting" time="1 min" />
        </PipelineStage>
      </Pipeline>,
    );
    const cards = Array.from(
      container.querySelectorAll<HTMLElement>("[data-slot=pipeline-card]"),
    );
    const arc = (card: HTMLElement) =>
      card.querySelector("[data-slot=pipeline-card-arc]");
    expect(cards[0]).toHaveClass("[--pipeline-time:var(--color-info)]");
    expect(cards[0]!.querySelector("[data-tone]")).toHaveAttribute(
      "data-tone",
      "info",
    );
    expect(cards[0]).toHaveTextContent("At work");
    expect(cards[1]).toHaveClass(
      "[--pipeline-time:var(--color-elapsed-caution)]",
    );
    expect(cards[1]!.querySelector("[data-tone]")).toHaveAttribute(
      "data-tone",
      "caution",
    );
    expect(cards[2]).toHaveClass("[--pipeline-time:var(--color-error)]");
    expect(cards[3]).toHaveClass("[--pipeline-time:var(--color-primary)]");
    // The badge takes the same colour as the arc.
    expect(
      cards[0]!.querySelector<HTMLElement>("[data-tone]")!.style.color,
    ).toContain("var(--pipeline-time)");
    expect(
      cards[0]!.querySelector("[data-slot=pipeline-card-glow]"),
    ).toHaveClass(
      "blur-(--card-rule-glow-blur)",
      "opacity-(--card-rule-glow-strength)",
    );
    expect(
      cards[0]!.querySelector("[data-slot=pipeline-card-arc-spin]"),
    ).toHaveClass(
      "animate-[spin_60s_linear_infinite]",
      "motion-reduce:animate-none",
    );
    expect(arc(cards[4]!)).toBeNull();
    expect(cards[4]!.querySelector("[data-tone]")).toBeNull();
  });

  it("is a group on the dotted canvas, or bare", () => {
    const { container, rerender } = render(
      <Pipeline>
        <PipelineStage value="a" label="A" />
      </Pipeline>,
    );
    const root = container.querySelector<HTMLElement>("[data-slot=pipeline]")!;
    expect(root).toHaveAttribute("role", "group");
    expect(root).toHaveAccessibleName("Stages");
    expect(root.className).toContain("radial-gradient");
    rerender(
      <Pipeline background="none">
        <PipelineStage value="a" label="A" />
      </Pipeline>,
    );
    expect(
      container.querySelector<HTMLElement>("[data-slot=pipeline]")!.className,
    ).not.toContain("radial-gradient");
  });
});
