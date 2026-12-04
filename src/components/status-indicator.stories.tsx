import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusIndicator } from "./status-indicator";

const meta = {
  title: "Components/Feedback/StatusIndicator",
  component: StatusIndicator,
} satisfies Meta<typeof StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-2 text-xs text-on-surface-variant">
      {(["success", "warning", "error", "neutral"] as const).map((tone) => (
        <span key={tone} className="flex h-4 items-center gap-1">
          <StatusIndicator tone={tone} />
          {tone}
        </span>
      ))}
    </div>
  ),
};

/** Dot and spinner share one slot: the text next to them does not move. */
export const BusyKeepsTheText: Story = {
  render: () => (
    <div className="flex flex-col gap-2 text-xs text-on-surface-variant">
      <span className="flex h-4 items-center gap-1">
        <StatusIndicator />
        Verarbeitet · 04.12.2026
      </span>
      <span className="flex h-4 items-center gap-1">
        <StatusIndicator busy busyLabel="Synchronisierung" />
        Synchronisierung
      </span>
    </div>
  ),
};
