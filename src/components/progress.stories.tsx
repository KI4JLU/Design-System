import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Progress } from "./progress";

const meta = {
  title: "Components/Feedback/Progress",
  component: Progress,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
  args: { "aria-label": "Hochladen" },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

/** shadcn/ui `progress`: a known share of work done, e.g. a file being uploaded. */
export const Default: Story = {
  args: { value: 60 },
  // ORACLES: the value given above.
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Hochladen" })).toHaveAttribute(
      "aria-valuenow",
      "60",
    );
  },
};

export const Empty: Story = { args: { value: 0 } };

export const Complete: Story = { args: { value: 100 } };
