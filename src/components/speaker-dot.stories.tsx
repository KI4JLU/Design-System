import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { SpeakerDot } from "./speaker-dot";

/**
 * A round dot in a speaker's colour, with a ring and a soft shadow that lift it off a card. It takes a
 * colour token and fades towards the surface colour at the bottom right (a lighter tone in the light theme).
 */
const meta = {
  title: "Components/Data Display/SpeakerDot",
  component: SpeakerDot,
  parameters: { layout: "padded" },
  args: { color: "var(--color-category-1)" },
} satisfies Meta<typeof SpeakerDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * The palette's first six colours, as the speakers of a transcript take them.
 *
 * `play` oracle: six dots, hidden from assistive technology [`aria-hidden`].
 */
export const Palette: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {[1, 2, 3, 4, 5, 6].map((index) => (
        <SpeakerDot key={index} {...args} color={`var(--color-category-${index})`} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll("[data-slot='speaker-dot']");
    await expect(dots).toHaveLength(6);
    await expect(dots[0]).toHaveAttribute("aria-hidden", "true");
  },
};

/** The three sizes, and the flat dot for a dense row. */
export const SizesAndFlat: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <SpeakerDot {...args} size="sm" />
      <SpeakerDot {...args} />
      <SpeakerDot {...args} size="lg" />
      <SpeakerDot {...args} raised={false} />
    </div>
  ),
};
