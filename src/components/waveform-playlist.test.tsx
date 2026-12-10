import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { WaveformPlayerHandle } from "./waveform-player";
import { WaveformPlaylist, type WaveformPlaylistFile } from "./waveform-playlist";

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
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// Peaks given, so nothing is fetched or decoded.
const files: WaveformPlaylistFile[] = [
  { source: "https://audio.example/teil-1.mp3", name: "teil-1.mp3", duration: 30, waveform: { peaks: [0.5], duration: 30 } },
  { source: "https://audio.example/teil-2.mp3", name: "teil-2.mp3", duration: 60, waveform: { peaks: [1], duration: 60 } },
];

function audioOf(container: HTMLElement): HTMLAudioElement {
  return container.querySelector("audio")!;
}

/** The media reports its length, as after its metadata loaded. */
function reportLength(audio: HTMLAudioElement, seconds: number): void {
  Object.defineProperty(audio, "duration", { value: seconds, configurable: true });
  Object.defineProperty(audio, "readyState", { value: 1, configurable: true });
  fireEvent.loadedMetadata(audio);
}

// ORACLES: the files' lengths written out above (30 s + 60 s = 90 s, the second starting at 30 s), the
// key's step (5 s) and what assistive tech is given (the slider's values). The drawn bars are not asserted.
describe("WaveformPlaylist", () => {
  it("is one seek bar over all files: their lengths added, named after the whole", () => {
    render(<WaveformPlaylist files={files} name="Transkript 1" />);
    const slider = screen.getByRole("slider", { name: "Position in Transkript 1" });
    expect(slider).toHaveAttribute("aria-valuemax", "90");
    expect(slider).toHaveAttribute("aria-valuetext", "00:00 von 01:30, teil-1.mp3");
  });

  it("shows the size of all files beside the name, and none when one file's size is unknown", () => {
    const sized = files.map((one, at) => ({ ...one, size: (at + 1) * 1024 * 1024 }));
    const { rerender } = render(<WaveformPlaylist files={sized} name="Transkript 1" />);
    // 1 MB + 2 MB.
    expect(screen.getByText("Transkript 1 · 3.0 MB")).toBeInTheDocument();
    rerender(<WaveformPlaylist files={files} name="Transkript 1" />);
    expect(screen.getByText("Transkript 1")).toBeInTheDocument();
  });

  it("loads the first file and plays through: at its end the second plays from its start", async () => {
    const { container } = render(<WaveformPlaylist files={files} />);
    const audio = audioOf(container);
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1.mp3");
    reportLength(audio, 30);
    fireEvent.play(audio);
    play.mockClear();

    await act(async () => {
      fireEvent.ended(audio);
    });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    await act(async () => {
      reportLength(audio, 60);
    });
    expect(audio.currentTime).toBe(0);
    expect(play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "00:30 von 01:30, teil-2.mp3");
  });

  it("does not tell the page it stopped while it passes from one file to the next", async () => {
    const onPlayingChange = vi.fn();
    const { container } = render(<WaveformPlaylist files={files} onPlayingChange={onPlayingChange} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    fireEvent.play(audio);
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);
    onPlayingChange.mockClear();
    // The browser sets `ended` before it tells the listeners.
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.ended(audio);
    });
    expect(onPlayingChange).not.toHaveBeenCalledWith(false);
  });

  it("seeks in the time line's seconds: a time in the second file loads it and lands there", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const onTimeUpdate = vi.fn();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} onTimeUpdate={onTimeUpdate} />);
    const audio = audioOf(container);
    reportLength(audio, 30);

    await act(async () => {
      ref.current!.seek(40);
    });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    await act(async () => {
      reportLength(audio, 60);
    });
    // 40 s of the whole are 10 s into the second file; nothing plays from a seek while paused.
    expect(audio.currentTime).toBe(10);
    expect(play).not.toHaveBeenCalled();
    expect(onTimeUpdate).toHaveBeenLastCalledWith(40);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "40");
  });

  it("reports the element's time as the time line's: 5 s into the second file are 35 s", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const onTimeUpdate = vi.fn();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} onTimeUpdate={onTimeUpdate} />);
    const audio = audioOf(container);
    await act(async () => {
      ref.current!.seek(31);
    });
    await act(async () => {
      reportLength(audio, 60);
    });
    audio.currentTime = 5;
    fireEvent.timeUpdate(audio);
    expect(onTimeUpdate).toHaveBeenLastCalledWith(35);
    expect(ref.current!.currentTime()).toBe(35);
  });

  it("plays a range of the time line in the file it falls in, and stops at its end", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    let done: Promise<void> | undefined;
    act(() => {
      done = ref.current!.playRange(50, 55);
    });
    await act(async () => {
      reportLength(audio, 60);
    });
    await act(async () => {
      await done;
    });
    expect(audio.currentTime).toBe(20);
    expect(play).toHaveBeenCalledTimes(1);
    fireEvent.play(audio);
    audio.currentTime = 25;
    fireEvent.timeUpdate(audio);
    expect(pause).toHaveBeenCalled();
  });

  it("plays a range across two files: on through the boundary, and stops where it ends", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    // 25–35 s: the last 5 s of the first file, the first 5 s of the second.
    await act(async () => {
      await ref.current!.playRange(25, 35);
    });
    expect(audio.currentTime).toBe(25);
    fireEvent.play(audio);
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.ended(audio);
    });
    Object.defineProperty(audio, "ended", { value: false, configurable: true });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    await act(async () => {
      reportLength(audio, 60);
    });
    expect(audio.currentTime).toBe(0);
    fireEvent.play(audio);
    pause.mockClear();
    audio.currentTime = 5;
    fireEvent.timeUpdate(audio);
    expect(pause).toHaveBeenCalled();
  });

  it("does not go on to the next file when a range ends exactly where its file ends", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    await act(async () => {
      await ref.current!.playRange(25, 30);
    });
    fireEvent.play(audio);
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.ended(audio);
    });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1.mp3");
  });

  it("keeps a seek made before the file at hand reported its length, the latest one", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    act(() => {
      ref.current!.seek(10);
      ref.current!.seek(12);
    });
    await act(async () => {
      reportLength(audio, 30);
    });
    expect(audio.currentTime).toBe(12);
  });

  it("plays on from the element as loaded when the next entry is the same source", async () => {
    const twice: WaveformPlaylistFile[] = [files[0]!, { ...files[0]!, name: "teil-1-nochmal.mp3" }];
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={twice} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    // 40 s are 10 s into the second entry; the element keeps its source, no new length comes.
    await act(async () => {
      ref.current!.seek(40);
    });
    expect(audio.currentTime).toBe(10);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "00:40 von 01:00, teil-1-nochmal.mp3");
  });

  it("tells the page play stopped when the next file fails to load", async () => {
    const onPlayingChange = vi.fn();
    const { container } = render(<WaveformPlaylist files={files} onPlayingChange={onPlayingChange} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    fireEvent.play(audio);
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.ended(audio);
    });
    expect(onPlayingChange).not.toHaveBeenCalledWith(false);
    await act(async () => {
      fireEvent.error(audio);
    });
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
  });

  it("keeps the playhead within a list that became shorter", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlaylist ref={ref} files={files} />);
    reportLength(audioOf(container), 30);
    await act(async () => {
      ref.current!.seek(60);
    });
    rerender(<WaveformPlaylist ref={ref} files={[files[0]!]} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuemax", "30");
    expect(slider).toHaveAttribute("aria-valuenow", "30");
    expect(ref.current!.currentTime()).toBe(30);
  });

  it("steps by the keys over the whole time line, from file to file", async () => {
    const { container } = render(<WaveformPlaylist files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    const slider = screen.getByRole("slider");
    await act(async () => {
      fireEvent.keyDown(slider, { key: "End" });
    });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    expect(slider).toHaveAttribute("aria-valuenow", "90");
  });

  it("names the time and the file under the pointer in the hover text", () => {
    render(<WaveformPlaylist files={files} />);
    const slider = screen.getByRole("slider");
    vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({ left: 0, width: 90, top: 0, height: 48 } as DOMRect);
    fireEvent.pointerMove(slider, { clientX: 45 });
    expect(slider.title).toBe("00:45 · teil-2.mp3");
  });

  // Oracles for the cases below: the Codex review of 10.12.2026, each case as it describes it.
  it("tells the page play stopped when paused between two files, and a later seek does not play", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const onPlayingChange = vi.fn();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} onPlayingChange={onPlayingChange} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    fireEvent.play(audio);
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.ended(audio);
    });
    Object.defineProperty(audio, "ended", { value: false, configurable: true });
    act(() => ref.current!.pause());
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
    play.mockClear();
    await act(async () => {
      reportLength(audio, 60);
    });
    await act(async () => {
      ref.current!.seek(40);
    });
    expect(play).not.toHaveBeenCalled();
  });

  it("waits for a replaced file at hand to report its length before a seek lands in it", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    const replaced = [{ ...files[0]!, source: "https://audio.example/teil-1-neu.mp3" }, files[1]!];
    rerender(<WaveformPlaylist ref={ref} files={replaced} />);
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1-neu.mp3");
    act(() => ref.current!.seek(12));
    await act(async () => {
      reportLength(audio, 30);
    });
    expect(audio.currentTime).toBe(12);
  });

  it("settles playRange only once the range in a file still loading was applied", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    let settled = false;
    act(() => {
      void ref.current!.playRange(50, 55).then(() => {
        settled = true;
      });
    });
    await act(async () => {});
    expect(settled).toBe(false);
    await act(async () => {
      reportLength(audio, 60);
    });
    await act(async () => {});
    expect(settled).toBe(true);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("settles a waiting playRange that a later request replaced", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    render(<WaveformPlaylist ref={ref} files={files} />);
    let settled = false;
    act(() => {
      void ref.current!.playRange(5, 10).then(() => {
        settled = true;
      });
      ref.current!.seek(12);
    });
    await act(async () => {});
    expect(settled).toBe(true);
  });

  it("settles a waiting playRange when the file at hand fails to load", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    let settled = false;
    act(() => {
      void ref.current!.playRange(5, 10).then(() => {
        settled = true;
      });
    });
    await act(async () => {
      fireEvent.error(audioOf(container));
    });
    expect(settled).toBe(true);
    expect(play).not.toHaveBeenCalled();
  });

  it("does not play a waiting range in a recording that took its file's place", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlaylist ref={ref} files={files} />);
    let settled = false;
    act(() => {
      void ref.current!.playRange(5, 10).then(() => {
        settled = true;
      });
    });
    rerender(<WaveformPlaylist ref={ref} files={[{ ...files[0]!, source: "https://audio.example/anders.mp3" }, files[1]!]} />);
    await act(async () => {
      reportLength(audioOf(container), 30);
    });
    expect(settled).toBe(true);
    expect(play).not.toHaveBeenCalled();
  });

  it("settles a waiting playRange when the playlist goes", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { unmount } = render(<WaveformPlaylist ref={ref} files={files} />);
    let settled = false;
    const handle = ref.current!;
    act(() => {
      void handle.playRange(5, 10).then(() => {
        settled = true;
      });
    });
    unmount();
    await act(async () => {});
    expect(settled).toBe(true);
  });

  it("reports a pause after a seek between two entries of the same source while playing", async () => {
    const twice: WaveformPlaylistFile[] = [files[0]!, { ...files[0]!, name: "teil-1-nochmal.mp3" }];
    const ref = React.createRef<WaveformPlayerHandle>();
    const onPlayingChange = vi.fn();
    const { container } = render(<WaveformPlaylist ref={ref} files={twice} onPlayingChange={onPlayingChange} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    fireEvent.play(audio);
    await act(async () => {
      ref.current!.seek(40);
    });
    // The element plays on and tells no new `play`; the user then pauses it.
    act(() => {
      fireEvent.pause(audio);
    });
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
  });

  it("settles playRange at once on an empty list and on a file that already failed", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlaylist ref={ref} files={[]} />);
    await expect(ref.current!.playRange(0, 1)).resolves.toBeUndefined();
    rerender(<WaveformPlaylist ref={ref} files={files} />);
    await act(async () => {
      fireEvent.error(audioOf(container));
    });
    let settled = false;
    act(() => {
      void ref.current!.playRange(5, 10).then(() => {
        settled = true;
      });
    });
    await act(async () => {});
    expect(settled).toBe(true);
  });

  it("tells the page play stopped when the file it was passing to leaves the list", async () => {
    const onPlayingChange = vi.fn();
    const { container, rerender } = render(<WaveformPlaylist files={files} onPlayingChange={onPlayingChange} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    fireEvent.play(audio);
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.ended(audio);
    });
    expect(onPlayingChange).not.toHaveBeenCalledWith(false);
    rerender(<WaveformPlaylist files={[files[0]!]} onPlayingChange={onPlayingChange} />);
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
  });

  it("goes back to the first file once the last one played to its end", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    await act(async () => {
      ref.current!.seek(85);
    });
    await act(async () => {
      reportLength(audio, 60);
    });
    fireEvent.play(audio);
    Object.defineProperty(audio, "ended", { value: true, configurable: true });
    await act(async () => {
      fireEvent.pause(audio);
      fireEvent.ended(audio);
    });
    Object.defineProperty(audio, "ended", { value: false, configurable: true });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1.mp3");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "0");
    play.mockClear();
    await act(async () => {
      reportLength(audio, 30);
    });
    expect(play).not.toHaveBeenCalled();
  });

  it("does not let an earlier play cut off by a later request settle the later one", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    // The first play stays open (buffering) and then ends without playing: the source changed under it.
    let finishFirst: () => void = () => {};
    play.mockImplementationOnce(() => new Promise<void>((resolve) => (finishFirst = resolve)));
    Object.defineProperty(audio, "paused", { value: true, configurable: true });
    act(() => {
      void ref.current!.playRange(5, 10);
    });
    let settled = false;
    act(() => {
      void ref.current!.playRange(40, 45).then(() => {
        settled = true;
      });
    });
    await act(async () => {
      finishFirst();
    });
    expect(settled).toBe(false);
    await act(async () => {
      reportLength(audio, 60);
    });
    await act(async () => {});
    expect(settled).toBe(true);
    expect(audio.currentTime).toBe(10);
  });

  it("lands a seek that went to another file and back in one batch on the file still loaded", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    act(() => {
      ref.current!.seek(40);
      ref.current!.seek(12);
    });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1.mp3");
    expect(audio.currentTime).toBe(12);
  });

  it("keeps the place in the file at hand when a file before it is removed", async () => {
    const three: WaveformPlaylistFile[] = [
      files[0]!,
      files[1]!,
      { source: "https://audio.example/teil-3.mp3", name: "teil-3.mp3", duration: 20, waveform: { peaks: [1], duration: 20 } },
    ];
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlaylist ref={ref} files={three} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    await act(async () => {
      ref.current!.seek(40);
    });
    await act(async () => {
      reportLength(audio, 60);
    });
    // 10 s into teil-2; teil-1 (30 s) goes: teil-2 starts at 0, the place stays 10 s into it.
    rerender(<WaveformPlaylist ref={ref} files={[three[1]!, three[2]!]} />);
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "10");
    expect(ref.current!.currentTime()).toBe(10);
  });

  it("holds the element's time within its file's share when the given duration is short", async () => {
    const onTimeUpdate = vi.fn();
    const { container } = render(<WaveformPlaylist files={files} onTimeUpdate={onTimeUpdate} />);
    const audio = audioOf(container);
    reportLength(audio, 31);
    audio.currentTime = 30.6;
    fireEvent.timeUpdate(audio);
    // teil-1 was given as 30 s: its time stops at the mark, it does not name teil-2 yet.
    expect(onTimeUpdate.mock.lastCall![0]).toBeCloseTo(30, 2);
    expect(onTimeUpdate.mock.lastCall![0]).toBeLessThan(30);
    expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toContain("teil-1.mp3");
  });

  it("plays a seek into another file asked for in the same handler: the new file, not the one before", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    let settled = false;
    await act(async () => {
      ref.current!.seek(40);
      void ref.current!.play().then(() => {
        settled = true;
      });
    });
    // The element still held teil-1 when play was asked: nothing plays before teil-2 is there.
    expect(play).not.toHaveBeenCalled();
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    await act(async () => {
      reportLength(audio, 60);
    });
    expect(audio.currentTime).toBe(10);
    expect(play).toHaveBeenCalledTimes(1);
    expect(settled).toBe(true);
  });

  it("does not play again on a seek right after pause, in the file at hand or in another", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    fireEvent.play(audio);
    play.mockClear();
    // The element's pause event has not come yet: the state still says playing.
    await act(async () => {
      ref.current!.pause();
      ref.current!.seek(2);
    });
    expect(play).not.toHaveBeenCalled();
    expect(audio.currentTime).toBe(2);
    await act(async () => {
      ref.current!.pause();
      ref.current!.seek(40);
    });
    await act(async () => {
      reportLength(audio, 60);
    });
    expect(play).not.toHaveBeenCalled();
    expect(audio.currentTime).toBe(10);
  });

  it("keeps a range waiting for its file when a file before it is removed", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const { container, rerender } = render(<WaveformPlaylist ref={ref} files={files} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    let settled = false;
    await act(async () => {
      void ref.current!.playRange(40, 50).then(() => {
        settled = true;
      });
    });
    // teil-1 goes before teil-2 reported its length: teil-2 is now the first file, 10 s in.
    rerender(<WaveformPlaylist ref={ref} files={[files[1]!]} />);
    expect(settled).toBe(false);
    await act(async () => {
      reportLength(audio, 60);
    });
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-2.mp3");
    expect(audio.currentTime).toBe(10);
    expect(play).toHaveBeenCalledTimes(1);
    expect(settled).toBe(true);
  });

  it("keeps the file at hand when a file is put before it in a list that was empty at first", async () => {
    const third: WaveformPlaylistFile = {
      source: "https://audio.example/teil-0.mp3",
      name: "teil-0.mp3",
      duration: 20,
      waveform: { peaks: [1], duration: 20 },
    };
    const { container, rerender } = render(<WaveformPlaylist files={[]} />);
    rerender(<WaveformPlaylist files={files} />);
    const audio = audioOf(container);
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1.mp3");
    rerender(<WaveformPlaylist files={[third, ...files]} />);
    expect(audio.getAttribute("src")).toBe("https://audio.example/teil-1.mp3");
  });

  it("does not report the new file's start while a seek into it waits for its length", async () => {
    const ref = React.createRef<WaveformPlayerHandle>();
    const onTimeUpdate = vi.fn();
    const { container } = render(<WaveformPlaylist ref={ref} files={files} onTimeUpdate={onTimeUpdate} />);
    const audio = audioOf(container);
    reportLength(audio, 30);
    await act(async () => {
      ref.current!.seek(40);
    });
    // The element resets to the new source's start before its metadata.
    audio.currentTime = 0;
    fireEvent.timeUpdate(audio);
    expect(onTimeUpdate).toHaveBeenLastCalledWith(40);
    expect(onTimeUpdate).not.toHaveBeenCalledWith(30);
  });
});

describe("WaveformPlaylist decoding", () => {
  // No peaks given: each file is fetched for decoding. The fetch never answers, so it stays in flight.
  const bare: WaveformPlaylistFile[] = [
    { source: "https://audio.example/lang.mp3", name: "lang.mp3", duration: 30, size: 2000 },
  ];

  it("keeps a fetch in flight when the list is mapped anew with the same files", async () => {
    const fetch = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetch);
    const { rerender } = render(<WaveformPlaylist files={bare.map((one) => ({ ...one }))} />);
    await act(async () => {});
    const calls = fetch.mock.calls.length;
    expect(calls).toBeGreaterThan(0);
    rerender(<WaveformPlaylist files={bare.map((one) => ({ ...one }))} />);
    await act(async () => {});
    expect(fetch).toHaveBeenCalledTimes(calls);
    vi.unstubAllGlobals();
  });

  it("tries a skipped file again when its size is corrected", async () => {
    const fetch = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetch);
    const { rerender } = render(<WaveformPlaylist files={bare} maxDecodeBytes={1000} />);
    await act(async () => {});
    expect(fetch).not.toHaveBeenCalled();
    rerender(<WaveformPlaylist files={[{ ...bare[0]!, size: 500 }]} maxDecodeBytes={1000} />);
    await act(async () => {});
    expect(fetch).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("tries a file skipped under a small limit again when the limit grows", async () => {
    const fetch = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetch);
    const { rerender } = render(<WaveformPlaylist files={bare} maxDecodeBytes={1000} />);
    await act(async () => {});
    expect(fetch).not.toHaveBeenCalled();
    rerender(<WaveformPlaylist files={bare} maxDecodeBytes={5000} />);
    await act(async () => {});
    expect(fetch).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
