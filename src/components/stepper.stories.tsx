import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Check } from "lucide-react";
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "./stepper";

/**
 * Steps in order (ReUI `stepper`, on JLU tokens): a wizard's steps, horizontal or vertical, done
 * steps with a check. A workflow's stages with their cards are `Pipeline`, built on it.
 */
const meta = {
  title: "Components/Navigation/Stepper",
  component: Stepper,
  subcomponents: { StepperItem, StepperTrigger, StepperIndicator, StepperSeparator, StepperTitle, StepperNav },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const steps = [
  { title: "Account", description: "Your name and email" },
  { title: "Workspace", description: "Where your team works" },
  { title: "Invite", description: "Who joins you" },
];

export const Default: Story = {
  render: () => (
    <Stepper defaultValue={2} indicators={{ completed: <Check aria-hidden className="size-3.5" /> }} className="max-w-2xl">
      <StepperNav>
        {steps.map((step, i) => (
          <StepperItem key={step.title} step={i + 1}>
            <StepperTrigger className="gap-3 text-start">
              <StepperIndicator>{i + 1}</StepperIndicator>
              <div className="flex flex-col gap-1">
                <StepperTitle>{step.title}</StepperTitle>
                <StepperDescription>{step.description}</StepperDescription>
              </div>
            </StepperTrigger>
            {i < steps.length - 1 && <StepperSeparator className="mx-3" />}
          </StepperItem>
        ))}
      </StepperNav>
      <StepperPanel className="pt-6 text-sm text-on-surface-variant">
        {steps.map((step, i) => (
          <StepperContent key={step.title} value={i + 1}>
            Step {i + 1}: {step.description.toLowerCase()}.
          </StepperContent>
        ))}
      </StepperPanel>
    </Stepper>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Step 2: where your team works.")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: /Invite/ }));
    await expect(canvas.getByText("Step 3: who joins you.")).toBeInTheDocument();
    await expect(canvas.getByRole("tab", { name: /Account/ })).toHaveAttribute("data-state", "completed");
  },
};
