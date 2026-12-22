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

  it("marks the stages before the current one done and the current one working", () => {
    const { container } = render(
      <Pipeline current="b" workingLabel="Läuft">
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
    expect(screen.getByRole("status")).toHaveTextContent("Läuft");
  });

  it("keeps a waiting current stage current, by its number instead of a spinner", () => {
    const { container, rerender } = render(
      <Pipeline current="b" working={false}>
        <PipelineStage value="a" label="A" />
        <PipelineStage value="b" label="B" />
      </Pipeline>,
    );
    expect(screen.queryByRole("status")).toBeNull();
    const current = container.querySelector<HTMLElement>(
      "[aria-current=step]",
    )!;
    expect(current).toHaveAttribute("data-value", "b");
    expect(
      current.querySelector("[data-slot=stepper-indicator]"),
    ).toHaveTextContent("2");
    rerender(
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
