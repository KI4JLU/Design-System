import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { tones } from "../test/fixtures/tones";
import { WaveformPlaylist, type WaveformPlaylistFile } from "./waveform-playlist";

/** Three recordings of one conversation, 8, 12 and 6 s long, each in its own pitch. */
function useRecordings(): WaveformPlaylistFile[] {
  return React.useMemo(
    () => [
      { source: tones(8, 160), name: "interview_teil-1.wav", duration: 8 },
      { source: tones(12, 220), name: "interview_teil-2.wav", duration: 12 },
      { source: tones(6, 300), name: "interview_teil-3.wav", duration: 6 },
    ],
    [],
  );
}

const meta = {
  title: "Components/Files/WaveformPlaylist",
  component: WaveformPlaylist,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
  args: { files: [] },
} satisfies Meta<typeof WaveformPlaylist>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Three files as one transcript's audio (ki-chat's „Transcript 1“ of several recordings): one waveform,
 * a thin line where a file ends, the time from the start of the first. Play runs through all three.
 */
export const Playground: Story = {
  render: (args) => <WaveformPlaylist {...args} files={useRecordings()} name="Transkript 1" />,
  // ORACLES: the lengths written above (8 + 12 + 6 = 26 s), the second file starting at 8 s, and the keys'
  // step of 5 s.
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole("slider", { name: "Position in Transkript 1" });
    await expect(slider).toHaveAttribute("aria-valuemax", "26");
    await expect(slider).toHaveAttribute("aria-valuetext", "00:00 von 00:26, interview_teil-1.wav");
    slider.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "10"));
    await expect(slider).toHaveAttribute("aria-valuetext", "00:10 von 00:26, interview_teil-2.wav");
  },
};

/** The speakers' turns across the files: a turn keeps its colour from one file to the next. */
export const Speakers: Story = {
  render: (args) => (
    <WaveformPlaylist
      {...args}
      files={useRecordings()}
      name="Transkript 1"
      density="default"
      stretches={[
        { start: 0, end: 6, color: "var(--color-category-6)", label: "Stimme 1" },
        { start: 6, end: 15, color: "var(--color-category-2)", label: "Stimme 2" },
        { start: 15, end: 26, color: "var(--color-category-6)", label: "Stimme 1" },
      ]}
    />
  ),
  // ORACLES: the stretch at 15–26 s (Stimme 1), reached with End, in the third file (20–26 s).
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole("slider");
    slider.focus();
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "26"));
    await expect(slider).toHaveAttribute("aria-valuetext", "00:26 von 00:26, interview_teil-3.wav");
  },
};

/** Compact, as a result page's band: the line with name and time is left out. */
export const Compact: Story = {
  render: (args) => <WaveformPlaylist {...args} files={useRecordings()} name="Transkript 1" compact />,
  // ORACLES: no visible time line text in compact mode; the slider remains.
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("00:00 / 00:26")).toBeNull();
    await expect(canvas.getByRole("slider")).toBeInTheDocument();
  },
};
