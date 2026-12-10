import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { PlayingIndicator } from "./playing-indicator";
import { Button } from "./button";

const meta: Meta<typeof PlayingIndicator> = {
  title: "Components/Feedback/PlayingIndicator",
  component: PlayingIndicator,
};
export default meta;
type Story = StoryObj<typeof PlayingIndicator>;

/** The arcs come in turn, 0.9 s a round; without motion it stands still with both. */
export const Default: Story = {};

/** In a pressed toggle while it plays (a sample chip in the app), as ki-chat: before the label, in its colour. */
export const InAChip: Story = {
  render: () => (
    <div className="flex w-64 gap-3">
      <Button type="button" variant="outline" aria-pressed="true" className="flex-1">
        <PlayingIndicator />
        Beispiel 1
      </Button>
      <Button type="button" variant="outline" aria-pressed="false" className="flex-1">
        Beispiel 2
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const arc = canvasElement.querySelector<SVGPathElement>('[data-slot=playing-indicator] [data-arc="2"]');
    if (!arc) throw new Error("no indicator");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    await expect(getComputedStyle(arc).animationName).toBe(motion ? "playing-arc-2" : "none");
  },
};
