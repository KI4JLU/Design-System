import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTrigger,
} from "./stepper";
import { useStepper } from "./stepper-context";

function Count() {
  const { stepsCount, activeStep } = useStepper();
  return (
    <p>
      Step {activeStep} of {stepsCount}
    </p>
  );
}

function Wizard({ steps = ["A", "B", "C"], disabled = [] as string[] }) {
  return (
    <Stepper defaultValue={1}>
      <StepperNav>
        {steps.map((name, i) => (
          <StepperItem
            key={name}
            step={i + 1}
            disabled={disabled.includes(name)}
          >
            <StepperTrigger>{name}</StepperTrigger>
          </StepperItem>
        ))}
      </StepperNav>
      <StepperPanel>
        {steps.map((name, i) => (
          <StepperContent key={name} value={i + 1}>
            Panel {name}
          </StepperContent>
        ))}
      </StepperPanel>
      <Count />
    </Stepper>
  );
}

describe("Stepper (fixes after the ReUI import)", () => {
  it("does not submit a form it sits in", async () => {
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Wizard />
      </form>,
    );
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute(
      "type",
      "button",
    );
    await userEvent.click(screen.getByRole("tab", { name: "B" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Panel B")).toBeInTheDocument();
  });

  it("connects each tab to its panel, with ids unique per stepper", () => {
    render(
      <>
        <Wizard />
        <Wizard />
      </>,
    );
    const [first, second] = screen.getAllByRole("tab", {
      name: "A",
      selected: true,
    });
    expect(first!.id).not.toBe(second!.id);
    const panel = document.getElementById(
      first!.getAttribute("aria-controls")!,
    );
    expect(panel).toHaveAttribute("role", "tabpanel");
    expect(panel).toHaveTextContent("Panel A");
    expect(panel).toHaveAccessibleName("A");
  });

  it("skips a disabled step with the arrow keys", async () => {
    render(<Wizard disabled={["B"]} />);
    screen.getByRole("tab", { name: "A" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "C" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "A" })).toHaveFocus();
  });

  it("forgets a removed step, for the arrow keys and the count", async () => {
    const { rerender } = render(<Wizard />);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
    rerender(<Wizard steps={["A", "C"]} />);
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument();
    screen.getByRole("tab", { name: "A" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "C" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "C" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "A" })).toHaveFocus();
  });
});
