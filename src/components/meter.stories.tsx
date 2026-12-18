import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mic } from "lucide-react";
import { expect } from "storybook/test";
import { Meter, MeterHeader, MeterLabel, MeterTrack, MeterValue } from "./meter";

/**
 * A level on a known scale, such as a quota or a microphone's input level.
 * For a share of work done use `Progress`. A meter with its own children is named by a
 * `MeterLabel` or by `aria-label` on its `MeterTrack`: on `Meter` the label stays on the outer
 * element and names nothing.
 */
const meta = {
  title: "Components/Feedback/Meter",
  component: Meter,
  decorators: [(Story) => <div className="w-full max-w-sm"><Story /></div>],
  args: { value: 38.2, max: 100, "aria-label": "Speicher" },
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The bare track: a level on a known scale. Name it with `aria-label`; `role="meter"`, not a progress bar. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const meter = canvas.getByRole("meter", { name: "Speicher" });
    await expect(meter).toHaveAttribute("aria-valuenow", "38.2");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
  },
};

/** Label and value above the track; the label names the meter, the value reads „38,2 von 100 GB“. */
export const WithHeader: Story = {
  args: { "aria-label": undefined },
  render: (args) => (
    <Meter {...args}>
      <MeterHeader>
        <MeterLabel>Speicher</MeterLabel>
        <MeterValue unit="GB" />
      </MeterHeader>
      <MeterTrack />
    </Meter>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole("meter", { name: "Speicher" });
    await expect(meter).toHaveAttribute("aria-valuetext", "38,2 von 100");
    await expect(canvas.getByText("38,2 von 100 GB")).toBeInTheDocument();
  },
};

/** Thresholds recolour the fill once reached; the reached threshold's label joins the value text. */
export const Thresholds: Story = {
  args: {
    value: 92,
    thresholds: [
      { value: 80, tone: "warning", label: "Fast voll" },
      { value: 95, tone: "destructive", label: "Voll" },
    ],
  },
  play: async ({ canvas }) => {
    const meter = canvas.getByRole("meter", { name: "Speicher" });
    await expect(meter).toHaveAttribute("aria-valuetext", "92 von 100, Fast voll");
  },
};

/**
 * A microphone's input level beside its icon, as a recorder's device picker shows it: small,
 * `getValueText` says it in per cent instead of the default „x von y“.
 */
export const InputLevel: Story = {
  args: {
    value: 46,
    size: "sm",
    "aria-label": "Eingangspegel",
    getValueText: (value: number) => `${Math.round(value)} %`,
  },
  render: (args) => (
    <div className="flex items-center gap-3">
      <Mic aria-hidden="true" className="size-4 shrink-0 text-on-surface-variant" />
      <Meter {...args} className="flex-1" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter", { name: "Eingangspegel" })).toHaveAttribute("aria-valuetext", "46 %");
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Meter {...args} size="sm" aria-label="Klein" />
      <Meter {...args} aria-label="Standard" />
      <Meter {...args} size="lg" aria-label="Groß" />
    </div>
  ),
};
