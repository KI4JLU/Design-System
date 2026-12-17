import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { InlineHint } from "./inline-hint";

/**
 * A quiet line of extra information under a control or an area: an info icon
 * and muted text, no box. A message that needs attention is an `Alert`; an
 * explanation that opens on demand is an `InfoHint`.
 */
const meta = {
  title: "Components/Feedback/InlineHint",
  component: InlineHint,
  args: {
    children:
      "Audiodateien, die du als Chat-Anhang, als Quelle in einem Thema oder in der Dateibibliothek hochlädst, erscheinen hier ebenfalls automatisch.",
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InlineHint>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Under a drop area (JustRAG's transcription page): extra information, no action asked. The text
 * wraps beside the icon; the icon stays on the first line.
 */
export const Default: Story = {
  // ORACLE: the browser's layout — a 16px icon beside 14px text, centred on the first line.
  play: async ({ canvasElement }) => {
    const hint = canvasElement.querySelector<HTMLElement>('[data-slot="inline-hint"]')!;
    const icon = hint.querySelector("svg")!.getBoundingClientRect();
    const text = hint.lastElementChild!.getBoundingClientRect();
    await expect(Math.round(icon.width)).toBe(16);
    await expect(getComputedStyle(hint).fontSize).toBe("14px");
    await expect(icon.left).toBeLessThan(text.left);
    const lineHeight = parseFloat(getComputedStyle(hint).lineHeight);
    await expect(Math.abs(icon.top + icon.height / 2 - (text.top + lineHeight / 2))).toBeLessThanOrEqual(1);
  },
};

/** `icon={null}`: the muted line alone. */
export const WithoutIcon: Story = { args: { icon: null } };
