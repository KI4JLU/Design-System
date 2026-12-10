import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Trash2 } from "lucide-react";
import { NotchedInput } from "./notched-input";
import { Button } from "./button";

const meta: Meta<typeof NotchedInput> = {
  title: "Components/Forms/NotchedInput",
  component: NotchedInput,
  args: { label: "Stimme 1", defaultValue: "Stimme 1" },
};
export default meta;
type Story = StoryObj<typeof NotchedInput>;

/** The label in a gap of the top border, in small capitals; it names the input. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("textbox", { name: "Stimme 1" })).toHaveValue("Stimme 1");
  },
};

/** `aria-invalid`: the frame and the label turn red. */
export const Invalid: Story = { args: { "aria-invalid": true, defaultValue: "" } };

export const Disabled: Story = { args: { disabled: true } };

/** In a row of named values: dot, field and trash centred on the field (the voices of a transcript). */
export const InARow: Story = {
  render: (args) => (
    <div className="flex max-w-xl items-center gap-3">
      <span aria-hidden="true" className="size-9 shrink-0 rounded-full bg-primary" />
      <NotchedInput {...args} />
      <Button variant="ghost-destructive" size="icon-sm" aria-label="Stimme 1 entfernen">
        <Trash2 aria-hidden="true" className="size-4" />
      </Button>
    </div>
  ),
};
