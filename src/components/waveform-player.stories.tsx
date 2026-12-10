import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FileHeadphone } from "lucide-react";
import { WaveformPlayer } from "./waveform-player";
import { Button } from "./button";
import { tones } from "../test/fixtures/tones";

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
 * `density="dense"`: one row of a list of files, as ki-chat's upload list draws it — the name bold,
 * size and time small (11px), a 36px play button, a 32px waveform. The row's actions go in `trailing`.
 */
export const Dense: Story = {
  render: (args) => <WaveformPlayer {...args} source={useTones()} name="huckfinn_01_twain_32kb.mp3" size={1_990_000} density="dense" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const play = canvas.getByRole("button", { name: "Abspielen" });
    await expect(Math.round(play.getBoundingClientRect().height)).toBe(36);
    const bar = canvas.getByRole("slider");
    await expect(Math.round(bar.getBoundingClientRect().height)).toBe(32);
    await expect(getComputedStyle(canvas.getByText("huckfinn_01_twain_32kb.mp3")).fontWeight).toBe("700");
  },
};

/**
 * An editable region (`onRegionChange`), as ki-chat's sample editor: two handles on the excerpt's
 * edges, dragged or moved by the keys; play plays the excerpt. Here inside the dense player, as a
 * sample's editor shows it.
 */
export const EditableRegion: Story = {
  render: function Render(args) {
    const [region, setRegion] = React.useState({ start: 4, end: 6 });
    // `below`: the readout under the waveform, as wide as it, as ki-chat's start and end fields.
    return (
      <WaveformPlayer
        {...args}
        source={useTones()}
        compact
        density="dense"
        region={region}
        onRegionChange={setRegion}
        below={
          <span className="text-sm tabular-nums">
            {region.start.toFixed(1)} s – {region.end.toFixed(1)} s
          </span>
        }
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const start = await canvas.findByRole("slider", { name: "Anfang des Ausschnitts" });
    start.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(start).toHaveAttribute("aria-valuenow", "5");
  },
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
