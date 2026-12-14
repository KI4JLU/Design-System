import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { LiveWaveform } from "./live-waveform";

// ORACLES: the German default names (the allowed change on import); what the component asks the
// browser for (the device written out in each case); a stopped track once it is not active.
describe("LiveWaveform", () => {
  const stop = vi.fn();
  const getUserMedia = vi.fn();

  beforeEach(() => {
    stop.mockReset();
    getUserMedia.mockReset().mockResolvedValue({ getTracks: () => [{ stop }] });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    class FakeAudioContext {
      state = "running";
      createAnalyser() {
        return { fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 8, getByteFrequencyData: () => undefined };
      }
      createMediaStreamSource() {
        return { connect: () => undefined };
      }
      close() {
        return Promise.resolve();
      }
    }
    vi.stubGlobal("AudioContext", FakeAudioContext);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is idle by default: a named image, a dotted rest line, no microphone", () => {
    const { container } = render(<LiveWaveform />);
    expect(screen.getByRole("img", { name: "Audiowellenform inaktiv" })).toBeInTheDocument();
    expect(container.querySelector(".border-dotted")).not.toBeNull();
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("names the processing state", () => {
    render(<LiveWaveform processing />);
    expect(screen.getByRole("img", { name: "Audio wird verarbeitet" })).toBeInTheDocument();
  });

  it("opens the chosen microphone while active and stops it when it is no longer", async () => {
    const { rerender } = render(<LiveWaveform active deviceId="mic-2" />);
    expect(await screen.findByRole("img", { name: "Live-Audiowellenform" })).toBeInTheDocument();
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(1));
    expect(getUserMedia.mock.calls[0][0].audio.deviceId).toEqual({ exact: "mic-2" });
    rerender(<LiveWaveform active={false} deviceId="mic-2" />);
    await waitFor(() => expect(stop).toHaveBeenCalled());
  });

  it("stops a microphone granted after it stopped waiting for it, and never reports it", async () => {
    let grant: (stream: unknown) => void = () => undefined;
    getUserMedia.mockReturnValue(new Promise((resolve) => { grant = resolve; }));
    const onStreamReady = vi.fn();
    const { unmount } = render(<LiveWaveform active onStreamReady={onStreamReady} />);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalled());
    unmount();
    grant({ getTracks: () => [{ stop }] });
    await waitFor(() => expect(stop).toHaveBeenCalled());
    expect(onStreamReady).not.toHaveBeenCalled();
  });

  it("keeps the microphone when the caller passes a new callback", async () => {
    const { rerender } = render(<LiveWaveform active onStreamReady={() => undefined} />);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(1));
    rerender(<LiveWaveform active onStreamReady={() => undefined} />);
    rerender(<LiveWaveform active onError={() => undefined} />);
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(stop).not.toHaveBeenCalled();
  });

  it("frees the microphone when the setup after it fails, and reports the error", async () => {
    const onError = vi.fn();
    const onStreamReady = vi.fn();
    class BrokenAudioContext {
      state = "running";
      createAnalyser(): never {
        throw new Error("fftSize");
      }
      close = vi.fn(() => Promise.resolve());
    }
    vi.stubGlobal("AudioContext", BrokenAudioContext);
    render(<LiveWaveform active onError={onError} onStreamReady={onStreamReady} />);
    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(stop).toHaveBeenCalled();
    expect(onStreamReady).not.toHaveBeenCalled();
  });

  it("keeps its height when the caller passes a style of its own", () => {
    render(<LiveWaveform height={40} style={{ opacity: 0.5 }} />);
    const root = screen.getByRole("img");
    expect(root.style.height).toBe("40px");
    expect(root.style.opacity).toBe("0.5");
  });

  it("asks for the new microphone when the device changes, and stops the old one", async () => {
    const { rerender } = render(<LiveWaveform active deviceId="mic-1" />);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(1));
    rerender(<LiveWaveform active deviceId="mic-2" />);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(2));
    expect(stop).toHaveBeenCalled();
    expect(getUserMedia.mock.calls[1][0].audio.deviceId).toEqual({ exact: "mic-2" });
  });

  it("frees the microphone and says so when the browser ends the capture", async () => {
    const listeners: Array<() => void> = [];
    getUserMedia.mockResolvedValue({
      getTracks: () => [{ stop, addEventListener: (_: string, listener: () => void) => listeners.push(listener) }],
    });
    const onStreamEnd = vi.fn();
    render(<LiveWaveform active onStreamEnd={onStreamEnd} />);
    await waitFor(() => expect(listeners).toHaveLength(1));
    act(() => listeners[0]());
    expect(stop).toHaveBeenCalled();
    expect(onStreamEnd).toHaveBeenCalledTimes(1);
    // No longer live although `active` stayed on: the rest line and the idle name come back.
    expect(screen.getByRole("img", { name: "Audiowellenform inaktiv" })).toBeInTheDocument();
  });

  it("is live again when the caller turns it off and on after the browser ended the capture", async () => {
    const listeners: Array<() => void> = [];
    getUserMedia.mockResolvedValue({
      getTracks: () => [{ stop, addEventListener: (_: string, listener: () => void) => listeners.push(listener) }],
    });
    const { rerender } = render(<LiveWaveform active />);
    await waitFor(() => expect(listeners).toHaveLength(1));
    act(() => listeners[0]());
    rerender(<LiveWaveform active={false} />);
    rerender(<LiveWaveform active />);
    expect(await screen.findByRole("img", { name: "Live-Audiowellenform" })).toBeInTheDocument();
  });

  it("resumes an audio context the browser created suspended, else on the next click", async () => {
    // Pending forever, as a browser may keep it: readiness must not wait for it.
    const resume = vi.fn(() => new Promise<void>(() => undefined));
    class SuspendedAudioContext {
      state = "suspended";
      resume = resume;
      createAnalyser() {
        return { fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 8, getByteFrequencyData: () => undefined };
      }
      createMediaStreamSource() {
        return { connect: () => undefined };
      }
      close() {
        return Promise.resolve();
      }
    }
    vi.stubGlobal("AudioContext", SuspendedAudioContext);
    const onStreamReady = vi.fn();
    render(<LiveWaveform active onStreamReady={onStreamReady} />);
    await waitFor(() => expect(onStreamReady).toHaveBeenCalled());
    // Tried at once; the browser kept it suspended (the fake never changes state), so a click tries again.
    expect(resume).toHaveBeenCalledTimes(1);
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(resume).toHaveBeenCalledTimes(2);
  });

  it("is live again after a device switch, also back to the device that ended", async () => {
    const listeners: Array<() => void> = [];
    getUserMedia.mockResolvedValue({
      getTracks: () => [{ stop, addEventListener: (_: string, listener: () => void) => listeners.push(listener) }],
    });
    const { rerender } = render(<LiveWaveform active deviceId="a" />);
    await waitFor(() => expect(listeners).toHaveLength(1));
    act(() => listeners[0]());
    expect(screen.getByRole("img", { name: "Audiowellenform inaktiv" })).toBeInTheDocument();
    rerender(<LiveWaveform active deviceId="b" />);
    rerender(<LiveWaveform active deviceId="a" />);
    expect(await screen.findByRole("img", { name: "Live-Audiowellenform" })).toBeInTheDocument();
  });

  it("does not report a caller's own error as a microphone failure", async () => {
    const onError = vi.fn();
    const onStreamReady = vi.fn(() => {
      throw new Error("recorder");
    });
    const reportError = vi.fn();
    vi.stubGlobal("reportError", reportError);
    render(<LiveWaveform active onError={onError} onStreamReady={onStreamReady} />);
    // The caller's error is reported as the page's own, not as a microphone failure.
    await waitFor(() => expect(reportError).toHaveBeenCalledWith(expect.objectContaining({ message: "recorder" })));
    expect(onError).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
  });

  it("closes the audio before telling the caller the stream ended, even if the caller throws", async () => {
    const close = vi.fn(() => Promise.resolve());
    class TrackedAudioContext {
      state = "running";
      createAnalyser() {
        return { fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 8, getByteFrequencyData: () => undefined };
      }
      createMediaStreamSource() {
        return { connect: () => undefined };
      }
      close = close;
    }
    vi.stubGlobal("AudioContext", TrackedAudioContext);
    const onStreamEnd = vi.fn(() => {
      expect(close).toHaveBeenCalled();
    });
    const onStreamReady = vi.fn();
    const { unmount } = render(<LiveWaveform active onStreamEnd={onStreamEnd} onStreamReady={onStreamReady} />);
    await waitFor(() => expect(onStreamReady).toHaveBeenCalled());
    unmount();
    expect(onStreamEnd).toHaveBeenCalledTimes(1);
  });

  it("leaves the canvas's size to CSS, so it never holds a shrinking row open", () => {
    const { container } = render(<LiveWaveform />);
    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    expect(canvas.style.width).toBe("");
    expect(canvas.className).toContain("absolute");
  });

  it("is not named live while the permission prompt is still open", async () => {
    getUserMedia.mockReturnValue(new Promise(() => undefined));
    render(<LiveWaveform active />);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalled());
    expect(screen.getByRole("img", { name: "Audiowellenform inaktiv" })).toBeInTheDocument();
  });

  it("is not named live when the microphone cannot be opened", async () => {
    getUserMedia.mockRejectedValue(new DOMException("denied", "NotAllowedError"));
    render(<LiveWaveform active />);
    await waitFor(() => expect(screen.getByRole("img", { name: "Audiowellenform inaktiv" })).toBeInTheDocument());
  });

  it("tries a suspended audio context again on a touch's pointerup", async () => {
    const resume = vi.fn(() => new Promise<void>(() => undefined));
    class SuspendedAudioContext {
      state = "suspended";
      resume = resume;
      createAnalyser() {
        return { fftSize: 0, smoothingTimeConstant: 0, frequencyBinCount: 8, getByteFrequencyData: () => undefined };
      }
      createMediaStreamSource() {
        return { connect: () => undefined };
      }
      close() {
        return Promise.resolve();
      }
    }
    vi.stubGlobal("AudioContext", SuspendedAudioContext);
    const onStreamReady = vi.fn();
    render(<LiveWaveform active onStreamReady={onStreamReady} />);
    await waitFor(() => expect(onStreamReady).toHaveBeenCalled());
    document.body.dispatchEvent(new Event("pointerup", { bubbles: true }));
    expect(resume).toHaveBeenCalledTimes(2);
  });

  it("takes the caller's name over its own", () => {
    render(<LiveWaveform aria-label="Eingangspegel" />);
    expect(screen.getByRole("img", { name: "Eingangspegel" })).toBeInTheDocument();
  });
});
