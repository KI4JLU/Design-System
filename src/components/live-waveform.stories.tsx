import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { Button } from "./button";
import { LiveWaveform } from "./live-waveform";

/**
 * A microphone's live level as moving bars, and a calm wave while audio is
 * processed. For a finished recording use `WaveformPlayer`. Pad a parent, not the component:
 * padding on it lets the canvas spill. As a level meter in `scrolling` mode pass
 * `fadeEdges={false}`, or the edge fade hides the newest bar.
 */
const meta = {
  title: "Components/Files/LiveWaveform",
  component: LiveWaveform,
  decorators: [(Story) => <div className="w-full max-w-md"><Story /></div>],
  args: { height: 48 },
} satisfies Meta<typeof LiveWaveform>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Not active: a dotted rest line, no microphone asked for. The bars take `currentColor`. */
export const Idle: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Audiowellenform inaktiv" })).toBeInTheDocument();
  },
};

/** While audio is worked on: a calm wave, still without a microphone. The bars take the colour of the text around them. */
export const Processing: Story = {
  args: { processing: true },
  render: (args) => (
    <div className="text-primary">
      <LiveWaveform {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Audio wird verarbeitet" })).toBeInTheDocument();
  },
};

/**
 * A microphone's level, as a recording shows it: the bars run from right to left
 * (`mode="scrolling"`), in the error red of a running recording, set on the wrapper. The button
 * asks for the microphone; the component opens and closes it itself. A refused or missing
 * microphone switches the preview off again and says so.
 */
export const MicrophonePreview: Story = {
  // No edge fade: the newest level sits at the right edge and keeps 3:1 there.
  args: { mode: "scrolling", fadeEdges: false },
  render: function Render(args) {
    const [active, setActive] = useState(false);
    const [failed, setFailed] = useState(false);
    return (
      <div className="flex flex-col items-start gap-4">
        <div className="w-full text-error">
          <LiveWaveform
            {...args}
            active={active}
            onError={() => {
              setActive(false);
              setFailed(true);
            }}
            // The browser ended the capture (a microphone unplugged): the preview is off again.
            onStreamEnd={() => setActive(false)}
          />
        </div>
        <Button
          variant={active ? "destructive-outline" : "destructive"}
          onClick={() => {
            setFailed(false);
            setActive(!active);
          }}
        >
          {active ? "Mikrofon ausschalten" : "Mikrofon testen"}
        </Button>
        {failed && (
          <p role="status" className="m-0 text-sm text-on-surface-variant">
            Kein Zugriff auf das Mikrofon.
          </p>
        )}
      </div>
    );
  },
};
