import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WaveformPlayer, type WaveformPlayerHandle } from "./waveform-player";

// jsdom has no media stack: `play`, `pause` and `load` are stubs, the audio's length is set by
// hand and its events are fired by hand, as the browser would.
const play = vi.fn(async () => {});
const pause = vi.fn();

beforeEach(() => {
  play.mockClear();
  pause.mockClear();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  // jsdom draws nothing: no context, so the player skips its drawing.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(() => {
  // Unmount first: the player pauses its audio then, which needs the stub still in place.
  cleanup();
  vi.restoreAllMocks();
});

const url = "https://audio.example/interview.mp3";

function audioOf(container: HTMLElement): HTMLAudioElement {
  return container.querySelector("audio")!;
}

/** The media reports its length, as after its metadata loaded. */
function reportLength(audio: HTMLAudioElement, seconds: number): void {
  Object.defineProperty(audio, "duration", { value: seconds, configurable: true });
  // HAVE_METADATA: a position can be set.
  Object.defineProperty(audio, "readyState", { value: 1, configurable: true });
  fireEvent.loadedMetadata(audio);
}

// ORACLES: the strings, seconds and spies written out in each case; what assistive tech is given
// (roles, names, slider values). Geometry and the drawn bars are not asserted here (the canvas).
describe("WaveformPlayer", () => {
  it("is an empty player without a source: play disabled, the seek bar out of the tab order", () => {
    render(<WaveformPlayer source={null} />);
    expect(screen.getByRole("button", { name: "Abspielen" })).toBeDisabled();
    expect(screen.getByRole("slider", { name: "Position" })).toHaveAttribute("tabindex", "-1");
  });

  it("draws its play button as a circle with a filled glyph", () => {
    render(<WaveformPlayer source={null} />);
    const play = screen.getByRole("button", { name: "Abspielen" });
    expect(play).toHaveClass("rounded-full");
    expect(play.querySelector("svg")).toHaveClass("fill-current");
  });

  // Oracle: ki-chat's sample editor (read 9.12.2026) — the start and end fields lie under the waveform,
  // as wide as it, and the play button stands beside both.
  it("puts `below` under the waveform, as wide as it, not under the play button", () => {
    render(<WaveformPlayer source={null} below={<span data-testid="fields">Anfang: 00:04</span>} />);
    const fields = screen.getByTestId("fields");
    const column = fields.parentElement!;
    expect(column).toContainElement(screen.getByRole("slider"));
    expect(column).not.toContainElement(screen.getByRole("button", { name: "Abspielen" }));
    expect(column).toHaveClass("flex-1", "flex-col");
  });

  it("names the seek bar after the audio and shows its size, in the labels it is given", () => {
    render(
      <WaveformPlayer
        source={url}
        name="Interview.mp3"
        size={2 * 1024 * 1024}
        labels={{ seek: (name) => `Seek ${name}`, play: "Play" }}
      />,
    );
    expect(screen.getByRole("slider", { name: "Seek Interview.mp3" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play" })).toBeEnabled();
    expect(screen.getByText("Interview.mp3 · 2.0 MB")).toBeInTheDocument();
  });

  it("knows its length once the media reported it, and seeks by the arrow keys", async () => {
    const onTimeUpdate = vi.fn();
    const { container } = render(
      <WaveformPlayer source={url} name="Interview.mp3" onTimeUpdate={onTimeUpdate} />,
    );
    const slider = screen.getByRole("slider");
    // Nothing to seek in before the length is known.
    expect(slider).toHaveAttribute("aria-valuemax", "0");

    reportLength(audioOf(container), 90);
    expect(slider).toHaveAttribute("aria-valuemax", "90");
    expect(slider).toHaveAttribute("aria-valuetext", "00:00 von 01:30");

    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onTimeUpdate).toHaveBeenLastCalledWith(5);
    await userEvent.keyboard("{PageUp}");
    expect(onTimeUpdate).toHaveBeenLastCalledWith(35);
    await userEvent.keyboard("{End}");
    expect(onTimeUpdate).toHaveBeenLastCalledWith(90);
    await userEvent.keyboard("{Home}");
    expect(onTimeUpdate).toHaveBeenLastCalledWith(0);
  });

  it("plays and pauses, and says so on the button", async () => {
    const onPlayingChange = vi.fn();
    const { container } = render(<WaveformPlayer source={url} onPlayingChange={onPlayingChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Abspielen" }));
    expect(play).toHaveBeenCalledTimes(1);

    // The media starts: the button turns into pause.
    fireEvent.play(audioOf(container));
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(pause).toHaveBeenCalled();
    fireEvent.pause(audioOf(container));
    expect(screen.getByRole("button", { name: "Abspielen" })).toBeInTheDocument();
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
  });

  it("pauses another player that was playing when one starts", () => {
    const { container } = render(
      <>
        <WaveformPlayer source={url} name="Eins" />
        <WaveformPlayer source={url} name="Zwei" />
      </>,
    );
    const [one, two] = Array.from(container.querySelectorAll("audio"));
    // jsdom's `paused` is true until told otherwise: the first one is playing.
    Object.defineProperty(one, "paused", { value: false, configurable: true });
    fireEvent.play(one!);
    fireEvent.play(two!);
    expect(pause).toHaveBeenCalled();
  });

  it("seeks on the time line it is given instead of its own audio, within its length", async () => {
    const onSeek = vi.fn();
    render(
      <WaveformPlayer
        source={url}
        name="Teil 2"
        timeline={{ peaks: [0.2, 1], duration: 120, time: 100, onSeek }}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuemax", "120");
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    slider.focus();
    await userEvent.keyboard("{PageUp}");
    expect(onSeek).toHaveBeenLastCalledWith(120);
    await userEvent.keyboard("{ArrowLeft}");
    expect(onSeek).toHaveBeenLastCalledWith(95);
  });

  it("tells when the waveform cannot be drawn, but not for a time line or a given waveform", () => {
    const { rerender } = render(
      <WaveformPlayer source={url} size={100} maxDecodeBytes={10} />,
    );
    expect(screen.getByText("Die Wellenform ist nicht verfügbar.")).toBeInTheDocument();

    rerender(
      <WaveformPlayer
        source={url}
        size={100}
        maxDecodeBytes={10}
        waveform={{ peaks: [0.5, 1], duration: 12 }}
      />,
    );
    expect(screen.queryByText("Die Wellenform ist nicht verfügbar.")).not.toBeInTheDocument();
  });

  it("takes its length from a given waveform when the media reports none", () => {
    const onDuration = vi.fn();
    const { container } = render(
      <WaveformPlayer
        source={url}
        waveform={{ peaks: [0.5], duration: 42 }}
        onDuration={onDuration}
      />,
    );
    // A recording: the media's length is infinite.
    reportLength(audioOf(container), Infinity);
    expect(onDuration).toHaveBeenCalledWith(42);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuemax", "42");
  });

  it("is driven from outside through its handle: seek, play a range, current time", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={ref} source={url} />);
    reportLength(audioOf(container), 60);

    act(() => ref.current!.seek(12));
    expect(ref.current!.currentTime()).toBe(12);

    await act(async () => {
      await ref.current!.playRange(20, 25);
    });
    expect(ref.current!.currentTime()).toBe(20);
    expect(play).toHaveBeenCalledTimes(1);
    expect(ref.current!.audio()).toBe(audioOf(container));
  });

  it("follows a source that is replaced while it plays: pause on offer again, no old range", () => {
    const onPlayingChange = vi.fn();
    const { container, rerender } = render(
      <WaveformPlayer source={url} onPlayingChange={onPlayingChange} />,
    );
    fireEvent.play(audioOf(container));
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();

    // The element empties on a new source without a `pause` event.
    rerender(<WaveformPlayer source="https://audio.example/other.mp3" onPlayingChange={onPlayingChange} />);
    fireEvent.emptied(audioOf(container));
    expect(screen.getByRole("button", { name: "Abspielen" })).toBeInTheDocument();
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
  });

  it("stops a range at its end on the media's time updates, also where frames are not drawn", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={ref} source={url} />);
    const audio = audioOf(container);
    reportLength(audio, 60);
    await act(async () => {
      await ref.current!.playRange(20, 25);
    });
    pause.mockClear();
    audio.currentTime = 24;
    fireEvent.timeUpdate(audio);
    expect(pause).not.toHaveBeenCalled();
    audio.currentTime = 25;
    fireEvent.timeUpdate(audio);
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it("starts a range only when the metadata is there, at its start", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={ref} source={url} />);
    const audio = audioOf(container);
    let started = false;
    const range = ref.current!.playRange(20, 25).then(() => {
      started = true;
    });
    // No metadata yet: nothing plays from the wrong position.
    await Promise.resolve();
    expect(play).not.toHaveBeenCalled();
    expect(started).toBe(false);

    reportLength(audio, 60);
    await act(async () => {
      await range;
    });
    expect(audio.currentTime).toBe(20);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("does not play a range asked for one file on the file that replaced it", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlayer ref={ref} source={url} />);
    const range = ref.current!.playRange(20, 25);
    // The element is reused for the next file; its metadata must not wake the old request.
    rerender(<WaveformPlayer ref={ref} source="https://audio.example/other.mp3" />);
    reportLength(audioOf(container), 60);
    await act(async () => {
      await range;
    });
    expect(play).not.toHaveBeenCalled();
  });

  it("does not start a range that waits for its metadata once the player was paused", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={ref} source={url} />);
    const range = ref.current!.playRange(20, 25);
    ref.current!.pause();
    reportLength(audioOf(container), 60);
    await act(async () => {
      await range;
    });
    expect(play).not.toHaveBeenCalled();
  });

  it("lets a newer range supersede one that still waits", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={ref} source={url} />);
    const first = ref.current!.playRange(10, 12);
    const second = ref.current!.playRange(30, 35);
    reportLength(audioOf(container), 60);
    await act(async () => {
      await Promise.all([first, second]);
    });
    expect(play).toHaveBeenCalledTimes(1);
    expect(audioOf(container).currentTime).toBe(30);
  });

  it("does not wait for metadata that cannot come: no source, or a source that failed", async () => {
    const empty = React.createRef<WaveformPlayerHandle>();
    render(<WaveformPlayer ref={empty} source={null} />);
    await act(async () => {
      await empty.current!.playRange(1, 2);
    });
    const failed = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={failed} source={url} />);
    Object.defineProperty(audioOf(container), "error", { value: { code: 4 }, configurable: true });
    await act(async () => {
      await failed.current!.playRange(1, 2);
    });
    expect(play).not.toHaveBeenCalled();
  });

  it("settles a range that waits when the player is unmounted", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { unmount } = render(<WaveformPlayer ref={ref} source={url} />);
    const range = ref.current!.playRange(20, 25);
    unmount();
    await expect(range).resolves.toBeUndefined();
    expect(play).not.toHaveBeenCalled();
  });

  it("reports the length when it changes, not when the callback is a new function", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { container, rerender } = render(<WaveformPlayer source={url} onDuration={first} />);
    reportLength(audioOf(container), 90);
    expect(first).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenCalledWith(90);
    // A parent's inline callback is new on every render: no second report for the same length.
    rerender(<WaveformPlayer source={url} onDuration={second} />);
    expect(second).not.toHaveBeenCalled();
    expect(first).toHaveBeenCalledTimes(1);
  });

  it("shows the time line's time in the counter, as the bar does", () => {
    render(
      <WaveformPlayer
        source={url}
        name="Teil 2"
        timeline={{ peaks: [0.2, 1], duration: 60, time: 20, onSeek: vi.fn() }}
      />,
    );
    expect(screen.getByText("00:20 / 01:00")).toBeInTheDocument();
  });

  it("does not start a range whose audio fails to load", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlayer ref={ref} source={url} />);
    const range = ref.current!.playRange(20, 25);
    fireEvent.error(audioOf(container));
    await act(async () => {
      await range;
    });
    expect(play).not.toHaveBeenCalled();
  });

  it("takes its length from a later durationchange when the metadata reported Infinity", () => {
    const { container } = render(<WaveformPlayer source={url} />);
    const audio = audioOf(container);
    reportLength(audio, Infinity);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuemax", "0");
    Object.defineProperty(audio, "duration", { value: 75, configurable: true });
    fireEvent.durationChange(audio);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuemax", "75");
  });

  it("says the waveform is unavailable also when decoding a local file failed", async () => {
    // jsdom has no Web Audio: the decode of a file small enough to try fails.
    render(<WaveformPlayer source={new Blob(["x"], { type: "audio/wav" })} name="a.wav" />);
    expect(await screen.findByText("Die Wellenform ist nicht verfügbar.")).toBeInTheDocument();
  });

  it("says who speaks at the playhead: read out with the position and shown", () => {
    const { container } = render(
      <WaveformPlayer
        source={url}
        name="a.mp3"
        stretches={[
          { start: 0, end: 30, color: "var(--color-category-1)", label: "Frau Becker" },
          { start: 30, end: 60, color: "var(--color-category-6)", label: "Herr Aydin" },
        ]}
      />,
    );
    reportLength(audioOf(container), 60);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuetext", "00:00 von 01:00, Frau Becker");
    expect(screen.getByText("Frau Becker · 00:00 / 01:00")).toBeInTheDocument();
    act(() => {
      audioOf(container).currentTime = 40;
      fireEvent.timeUpdate(audioOf(container));
    });
    expect(slider).toHaveAttribute("aria-valuetext", "00:40 von 01:00, Herr Aydin");
  });

  it("does not seek on a time line while there is no source, as its slider is disabled", async () => {
    const onSeek = vi.fn();
    render(<WaveformPlayer source={null} timeline={{ peaks: [0.2, 1], duration: 120, time: 10, onSeek }} />);
    await userEvent.click(screen.getByRole("slider"));
    expect(onSeek).not.toHaveBeenCalled();
  });

  it("draws a list row's player when dense: bold name, small size and time, a larger play button, a lower bar", () => {
    render(<WaveformPlayer source={null} name="Interview.mp3" size={2 * 1024 * 1024} density="dense" />);
    expect(screen.getByText("Interview.mp3")).toHaveClass("font-bold");
    expect(screen.getByText("2.0 MB")).toHaveClass("text-[11px]");
    expect(screen.getByRole("button", { name: "Abspielen" })).toHaveClass("size-9", "rounded-full");
    expect(screen.getByRole("slider")).toHaveClass("h-8");
  });

  it("keeps the default player as it was: name and size in one text, a 48px bar", () => {
    render(<WaveformPlayer source={null} name="Interview.mp3" size={2 * 1024 * 1024} />);
    expect(screen.getByText("Interview.mp3 · 2.0 MB")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveClass("h-12");
  });

  // ORACLE: ki-chat's sample editor (the developer's screenshots, 8.12.2026): two handles on the excerpt's edges.
  it("puts two handles on an editable region, moved by the keys and kept a second apart", async () => {
    const onRegionChange = vi.fn();
    const { container } = render(
      <WaveformPlayer source={url} region={{ start: 10, end: 14 }} onRegionChange={onRegionChange} />,
    );
    act(() => reportLength(audioOf(container), 60));
    const start = screen.getByRole("slider", { name: "Anfang des Ausschnitts" });
    const end = screen.getByRole("slider", { name: "Ende des Ausschnitts" });
    expect(start).toHaveAttribute("aria-valuenow", "10");
    expect(start).toHaveAttribute("aria-valuetext", "00:10");
    expect(end).toHaveAttribute("aria-valuemax", "60");

    start.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onRegionChange).toHaveBeenLastCalledWith({ start: 11, end: 14 });
    // Page Up would pass the end: it stops a second before it.
    await userEvent.keyboard("{PageUp}");
    expect(onRegionChange).toHaveBeenLastCalledWith({ start: 13, end: 14 });
    end.focus();
    await userEvent.keyboard("{End}");
    expect(onRegionChange).toHaveBeenLastCalledWith({ start: 10, end: 60 });
  });

  // ORACLE: ki-chat's sample editor (the developer's screenshot, 9.12.2026): a dark line marks where it plays,
  // between the region's handles, as tall as they are.
  it("marks where an editable region plays with a line in the text colour, and no other player", () => {
    const { container, rerender } = render(
      <WaveformPlayer source={url} region={{ start: 10, end: 14 }} onRegionChange={() => {}} />,
    );
    const audio = audioOf(container);
    act(() => reportLength(audio, 60));
    Object.defineProperty(audio, "currentTime", { value: 12, configurable: true, writable: true });
    act(() => {
      fireEvent.timeUpdate(audio);
    });
    const line = container.querySelector<HTMLElement>("[data-slot=waveform-playhead]")!;
    expect(line).toHaveAttribute("aria-hidden", "true");
    expect(line).toHaveClass("bg-on-surface", "w-0.5", "pointer-events-none");
    expect(line.style.left).toBe("20%");
    rerender(<WaveformPlayer source={url} region={{ start: 10, end: 14 }} />);
    expect(container.querySelector("[data-slot=waveform-playhead]")).toBeNull();
  });

  it("has no handles without onRegionChange, nor on a given timeline", () => {
    const { container, rerender } = render(<WaveformPlayer source={url} region={{ start: 10, end: 14 }} />);
    act(() => reportLength(audioOf(container), 60));
    expect(screen.queryByRole("slider", { name: "Anfang des Ausschnitts" })).toBeNull();
    rerender(
      <WaveformPlayer
        source={url}
        region={{ start: 10, end: 14 }}
        onRegionChange={() => {}}
        timeline={{ peaks: null, duration: 60, time: 0, onSeek: () => {} }}
      />,
    );
    expect(screen.queryByRole("slider", { name: "Anfang des Ausschnitts" })).toBeNull();
  });

  it("hides the line with name and time when compact", () => {
    render(<WaveformPlayer source={url} name="Interview.mp3" compact />);
    expect(screen.queryByText("Interview.mp3")).not.toBeInTheDocument();
    // The seek bar still carries the name.
    expect(screen.getByRole("slider", { name: "Position in Interview.mp3" })).toBeInTheDocument();
  });
});
