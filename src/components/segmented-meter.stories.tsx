import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { SegmentedMeter, SegmentedMeterLegend } from "./segmented-meter";

const meta = {
  title: "Components/Feedback/SegmentedMeter",
  component: SegmentedMeter,
  decorators: [(Story) => <div className="w-full max-w-sm"><Story /></div>],
  args: {
    segments: [
      { label: "System", description: "Anweisungen für das Modell", value: 6, tone: "chart-1" },
      { label: "Verlauf", description: "Bisherige Nachrichten", value: 31, tone: "chart-2" },
      { label: "Quellen", description: "Abgerufene Textstellen", value: 15, tone: "chart-3" },
      { label: "Anhänge", description: "Mitgesendete Dateien", value: 10, tone: "chart-4" },
    ],
    threshold: { value: 80, label: "Zusammenfassen ab 80 %" },
  },
} satisfies Meta<typeof SegmentedMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ContextUsage: Story = {
  render: (args) => <SegmentedMeter {...args}><SegmentedMeterLegend /></SegmentedMeter>,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("img", { name: /System 6 %, Verlauf 31 %, Quellen 15 %, Anhänge 10 %, Frei 38 %/ });
    const track = bar.getBoundingClientRect();
    const marker = bar.querySelector('[data-slot="segmented-meter-marker"]')!.getBoundingClientRect();
    await expect((marker.left - track.left) / track.width).toBeCloseTo(0.8, 2);
    // Sample the painted bar at the middle of each supplied share and of the 38 % remainder.
    for (const [percent, tone] of [[3, "chart-1"], [21.5, "chart-2"], [44.5, "chart-3"], [57, "chart-4"], [81, "track"]] as const) {
      const hit = bar.ownerDocument.elementFromPoint(track.left + track.width * percent / 100, track.top + track.height / 2);
      await expect(hit).toHaveAttribute("data-tone", tone);
    }
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5);
  },
};

export const BarOnly: Story = { args: { threshold: undefined } };
