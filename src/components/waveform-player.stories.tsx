import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { FileHeadphone } from "lucide-react";
import { WaveformPlayer } from "./waveform-player";
import { Button } from "./button";

/**
 * A short mono WAV, synthesised here so the stories need no audio file: a few tones with pauses,
 * which gives the waveform some shape. 8 kHz, 16 bit.
 */
function tones(seconds: number): Blob {
  const rate = 8000;
  const samples = rate * seconds;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const text = (offset: number, value: string): void => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i++) {
    const t = i / rate;
    // Phrases of a second and a half with a pause between, each louder in the middle.
    const phrase = t % 2;
    const envelope = phrase < 1.5 ? Math.sin((phrase / 1.5) * Math.PI) : 0;
    const pitch = 180 + 90 * Math.floor(t / 2 % 3);
    view.setInt16(44 + i * 2, Math.sin(2 * Math.PI * pitch * t) * envelope * 0.6 * 32767, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}

/** The same file for every story; a story that needs a longer one makes its own. */
function useTones(seconds = 12): Blob {
  return React.useMemo(() => tones(seconds), [seconds]);
}

const meta = {
  title: "Components/Files/WaveformPlayer",
  component: WaveformPlayer,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
  args: { source: null },
} satisfies Meta<typeof WaveformPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A local file: its waveform is decoded in the browser, the bar is the seek bar. */
export const Playground: Story = {
  render: (args) => <WaveformPlayer {...args} source={useTones()} name="interview.wav" />,
  // ORACLES: the file's name and length (12 s, written in `tones(12)`), and the keys' step of 5 s.
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole("slider", { name: "Position in interview.wav" });
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuemax", "12"));
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "5"));
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "12"));
  },
};

/** No source yet: the controls are there and disabled, the bars are the placeholder. */
export const Empty: Story = {
  // ORACLES: the labels.
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Abspielen" })).toBeDisabled();
  },
};

/** Stretches in the category colours: one per speaker's turn, played full and dimmed ahead. */
export const SpeakerStretches: Story = {
  render: (args) => (
    <WaveformPlayer
      {...args}
      source={useTones()}
      name="gespraech.wav"
      stretches={[
        { start: 0, end: 3.5, color: "var(--color-category-1)", label: "Frau Becker" },
        { start: 4, end: 7.5, color: "var(--color-category-6)", label: "Herr Aydin" },
        { start: 8, end: 11.5, color: "var(--color-category-1)", label: "Frau Becker" },
      ]}
    />
  ),
};

/** A window highlighted behind the bars, e.g. the voice sample being edited. */
export const Region: Story = {
  render: (args) => (
    <WaveformPlayer {...args} source={useTones()} name="probe.wav" region={{ start: 4, end: 8 }} />
  ),
};

/** Name and size above the bar, an icon before them, actions after the bar. */
export const WithIconAndActions: Story = {
  render: (args) => (
    <WaveformPlayer
      {...args}
      source={useTones()}
      name="vorlesung_01.wav"
      size={190_000}
      icon={<FileHeadphone aria-hidden="true" className="size-4" />}
      trailing={
        <Button type="button" variant="ghost-destructive" size="sm">
          Entfernen
        </Button>
      }
    />
  ),
};

/** For rows that show the name and time themselves: the player is the controls and the bar only. */
export const Compact: Story = {
  render: (args) => <WaveformPlayer {...args} source={useTones()} name="notiz.wav" compact />,
};

/**
 * Audio too large to decode here: the waveform computed elsewhere (a server's peaks) is drawn
 * instead. Without one, the placeholder bars are drawn and the player says so.
 */
export const GivenWaveform: Story = {
  render: (args) => (
    <WaveformPlayer
      {...args}
      source={useTones()}
      name="aufnahme_lang.wav"
      size={400 * 1024 * 1024}
      maxDecodeBytes={100 * 1024 * 1024}
      waveform={{
        peaks: Array.from({ length: 200 }, (_, i) => 0.2 + 0.8 * Math.abs(Math.sin(i / 7))),
        duration: 12,
      }}
    />
  ),
};

export const NoWaveform: Story = {
  render: (args) => (
    <WaveformPlayer
      {...args}
      source={useTones()}
      name="aufnahme_lang.wav"
      size={400 * 1024 * 1024}
      maxDecodeBytes={100 * 1024 * 1024}
    />
  ),
  // ORACLES: the German default label.
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Die Wellenform ist nicht verfügbar.")).toBeInTheDocument();
  },
};

const onSeek = fn();

/** One bar over a time line that is not this audio's own, e.g. several files after each other. */
export const Timeline: Story = {
  render: (args) => {
    const [time, setTime] = React.useState(20);
    return (
      <WaveformPlayer
        {...args}
        source={useTones()}
        name="Teil 2 von 3"
        timeline={{
          peaks: Array.from({ length: 200 }, (_, i) => 0.3 + 0.7 * Math.abs(Math.sin(i / 9))),
          duration: 60,
          time,
          onSeek: (seconds) => {
            onSeek(seconds);
            setTime(seconds);
          },
        }}
        stretches={[
          { start: 0, end: 25, color: "var(--color-category-1)", label: "Frau Becker" },
          { start: 25, end: 60, color: "var(--color-category-6)", label: "Herr Aydin" },
        ]}
      />
    );
  },
  // ORACLES: the time line's length (60 s) and the key's step (5 s) from the story's own numbers.
  play: async ({ canvas, userEvent }) => {
    onSeek.mockClear();
    const slider = canvas.getByRole("slider");
    await expect(slider).toHaveAttribute("aria-valuemax", "60");
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(onSeek).toHaveBeenLastCalledWith(25);
  },
};

/** The texts for another language. */
export const EnglishLabels: Story = {
  render: (args) => (
    <WaveformPlayer
      {...args}
      source={useTones()}
      name="lecture.wav"
      labels={{
        play: "Play",
        pause: "Pause",
        seek: (name) => `Position in ${name}`,
        time: (current, total) => `${current} of ${total}`,
      }}
    />
  ),
  // ORACLES: the labels given above.
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Play" })).toBeEnabled();
  },
};
