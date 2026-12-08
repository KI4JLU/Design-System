import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { ProgressRing } from "./progress-ring";

const meta = {
  title: "Components/Feedback/ProgressRing",
  component: ProgressRing,
  args: { value: 62, threshold: 80, "aria-label": "Kontextauslastung" },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    tone: { control: "select", options: ["default", "warning", "error"] },
    size: { control: "select", options: ["xs", "sm", "default", "lg"] },
  },
} satisfies Meta<typeof ProgressRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ContextUsage: Story = {};
export const AboveThreshold: Story = { args: { value: 81, tone: "warning" } };

export const ComposerTrigger: Story = {
  render: (args) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label={`Kontextdetails öffnen, ${args.value} % belegt`}>
          <ProgressRing {...args} size="xs" />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Kontextdetails">Kontextauslastung {args.value} %. Zusammenfassen ab {args.threshold} %.</PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: /Kontextdetails öffnen/ });
    await expect(trigger.getBoundingClientRect().width).toBe(32);
    // The ring keeps its own 20px inside the compact button, whose glyph rule is 16px.
    await expect(trigger.querySelector("svg")!.getBoundingClientRect().width).toBe(20);
    await userEvent.click(trigger);
    await expect(within(canvasElement.ownerDocument.body).getByRole("dialog", { name: "Kontextdetails" })).toHaveTextContent(/Kontextauslastung 62/);
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
  },
};
