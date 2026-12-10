import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_MAX_DECODE_BYTES,
  UNPLAYED_STRETCH_ALPHA,
  WEBM_DECODE_MAX_SECONDS,
  barFill,
  barStretchColors,
  blobWaveform,
  computePeaks,
  decodesLocally,
  drawWaveform,
  formatMegabytes,
  formatTime,
  joinPeaks,
  nextLoad,
  overviewPeaks,
  placeholderPeaks,
  resolveTokenColor,
  sourceLength,
  stretchTitle,
  timeToX,
  urlWaveform,
  type MediaLength,
  type SourceLoad,
  type WaveformDrawing,
} from "./waveform";

afterEach(() => {
  vi.unstubAllGlobals();
});

// ORACLES: hand-computed numbers (halves and quarters are exact in 32 bits), the sizes and
// strings written out in each case, and the order in which a recorded canvas context was painted.
// Nothing a function returns is fed back into its own expectation.

describe("computePeaks", () => {
  it("scales the loudest bucket to 1", () => {
    const channel = new Float32Array([0, 0.125, -0.5, 0.25, 0, 0, 0.0625, -0.0625]);
    expect(computePeaks(channel, 4)).toEqual([0.25, 1, 0, 0.125]);
  });

  it("shows a voice recorded on one channel only: a bucket is as loud as its loudest channel", () => {
    const left = new Float32Array([0.5, 0, 0, 0]);
    const right = new Float32Array([0, 0, 1, 0]);
    expect(computePeaks([left, right], 4)).toEqual([0.5, 0, 1, 0]);
  });

  it("stays finite for silence and short audio", () => {
    expect(computePeaks(new Float32Array(10), 4)).toEqual([0, 0, 0, 0]);
    expect(computePeaks(new Float32Array([0.5]), 3)).toEqual([1, 0, 0]);
  });

  it("draws even placeholder bars", () => {
    expect(placeholderPeaks(3)).toEqual([0.45, 0.45, 0.45]);
  });
});

describe("overviewPeaks", () => {
  it("folds finer peaks into the fixed number, the loudest of each stretch", () => {
    expect(overviewPeaks([0.1, 0.5, 0.2, 0.25], 2)).toEqual([1, 0.5]);
    // Fewer peaks than bars are stretched.
    expect(overviewPeaks([0.5, 1], 4)).toEqual([0.5, 0.5, 1, 1]);
    expect(overviewPeaks([], 3)).toEqual(placeholderPeaks(3));
  });
});

describe("joinPeaks", () => {
  it("gives each file the share of the peaks its length has, its own peaks resampled into it", () => {
    // 30 s and 10 s into 8 peaks: 6 and 2; each file's loudest of its stretch.
    expect(
      joinPeaks(
        [
          { peaks: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], duration: 30 },
          { peaks: [1, 0.5, 0.25, 0.75], duration: 10 },
        ],
        8,
      ),
    ).toEqual([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 1, 0.75]);
  });

  it("draws the placeholder in the share of a file without peaks; a file of no length takes no time", () => {
    expect(joinPeaks([{ peaks: null, duration: 10 }, { peaks: [1], duration: 0 }], 4)).toEqual([0.45, 0.45, 0.45, 0.45]);
  });

  it("bins on the shared time line: many short files take only their share of the time", () => {
    // 10 clips of 1 s (loud) and one of 90 s (quiet) into 10 peaks of 10 s each: the clips fill the first
    // peak only, as the file marks and the seek bar place them; a peak per clip would take 10 of the 10.
    const clips = Array.from({ length: 10 }, () => ({ peaks: [1], duration: 1 }));
    const joined = joinPeaks([...clips, { peaks: [0.25, 0.25, 0.25], duration: 90 }], 10);
    expect(joined).toHaveLength(10);
    expect(joined[0]).toBe(1);
    expect(joined.slice(1)).toEqual([0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25]);
  });
});

describe("the decode limit", () => {
  it("does not decode files over 100 MB, or over the limit it is given", async () => {
    const huge = { size: DEFAULT_MAX_DECODE_BYTES + 1 } as Blob;
    await expect(blobWaveform(huge)).resolves.toBeNull();
    expect(decodesLocally({ size: 2000 }, undefined, 1000)).toBe(false);
    expect(decodesLocally({ size: 1000 }, undefined, 1000)).toBe(true);
  });

  it("decodes WebM only of a known duration up to 20 minutes, however small", async () => {
    // An hour of quiet meeting at a variable bitrate: under a megabyte, decoded 660 MB.
    const meeting = { size: 800 * 1024, type: "audio/webm;codecs=opus" } as Blob;
    expect(decodesLocally(meeting)).toBe(false);
    expect(decodesLocally(meeting, 3600)).toBe(false);
    await expect(blobWaveform(meeting, 3600)).resolves.toBeNull();
    expect(decodesLocally(meeting, null)).toBe(false);
    expect(decodesLocally(meeting, Infinity)).toBe(false);
    expect(decodesLocally(meeting, Number.NaN)).toBe(false);
    expect(decodesLocally(meeting, WEBM_DECODE_MAX_SECONDS)).toBe(true);
    expect(decodesLocally(meeting, WEBM_DECODE_MAX_SECONDS + 1)).toBe(false);
    // Audio by URL has no type: its name tells.
    expect(decodesLocally({ size: 1024, name: "take-20261007.webm" })).toBe(false);
    expect(decodesLocally({ size: 1024, name: "take-20261007.webm" }, 60)).toBe(true);
  });

  it("keeps the limit on the bytes of other formats", () => {
    const limit = DEFAULT_MAX_DECODE_BYTES;
    expect(decodesLocally({ size: limit, name: "interview.wav" })).toBe(true);
    expect(decodesLocally({ size: limit, type: "audio/ogg" })).toBe(true);
    expect(decodesLocally({ size: limit, type: "audio/wav", name: "a.webm" })).toBe(true);
    expect(decodesLocally({ size: limit + 1 })).toBe(false);
    expect(decodesLocally({ size: limit + 1, type: "audio/webm" }, 60)).toBe(false);
  });

  it("reads a generic type as no type: the file name decides for WebM", () => {
    expect(decodesLocally({ size: 1, type: "application/octet-stream", name: "a.webm" })).toBe(false);
    expect(decodesLocally({ size: 1, type: "application/octet-stream", name: "a.webm" }, 60)).toBe(true);
    expect(decodesLocally({ size: 1, type: "binary/octet-stream", name: "a.wav" })).toBe(true);
  });

  it("does not download remote audio that declares more", async () => {
    const cancel = vi.fn(async () => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: new Headers({ "Content-Length": String(DEFAULT_MAX_DECODE_BYTES + 1) }),
        body: { cancel },
      })),
    );
    await expect(urlWaveform("https://storage.example/a.wav")).resolves.toBeNull();
    expect(cancel).toHaveBeenCalled();
  });

  it("does not download a remote WebM by its response type, and not one of unknown length", async () => {
    const cancel = vi.fn(async () => {});
    // The display name says nothing: the response's type does.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: new Headers({ "Content-Type": "audio/webm", "Content-Length": "1000" }),
        body: { cancel },
      })),
    );
    await expect(urlWaveform("https://storage.example/audio/42")).resolves.toBeNull();
    expect(cancel).toHaveBeenCalledTimes(1);
    // A response without a type falls back on the URL's extension.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: new Headers({ "Content-Length": "1000" }),
        body: { cancel },
      })),
    );
    await expect(urlWaveform("https://storage.example/a.webm?x=1")).resolves.toBeNull();
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it("is null, not an unhandled rejection, when reading the body is aborted or fails", async () => {
    const read = vi.fn(async () => Promise.reject(new DOMException("Aborted", "AbortError")));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        headers: new Headers({ "Content-Type": "audio/wav" }),
        body: { getReader: () => ({ read, cancel: async () => {} }) },
      })),
    );
    await expect(urlWaveform("https://storage.example/a.wav")).resolves.toBeNull();
    expect(read).toHaveBeenCalled();
  });

  it("falls back to no waveform, not a rejected promise, for a file that cannot be read", async () => {
    const unreadable = new Blob(["x"]);
    vi.spyOn(unreadable, "arrayBuffer").mockRejectedValue(new Error("gone"));
    await expect(blobWaveform(unreadable)).resolves.toBeNull();
  });

  it("asks with the page's own cookies only, so a public file on another origin can be read", async () => {
    const fetchMock = vi.fn(async () => Promise.reject(new Error("offline")));
    vi.stubGlobal("fetch", fetchMock);
    await urlWaveform("https://cdn.example/a.wav");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://cdn.example/a.wav",
      expect.objectContaining({ credentials: "same-origin" }),
    );
  });

  it("is null for audio that cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    await expect(urlWaveform("https://storage.example/a.wav")).resolves.toBeNull();
  });
});

describe("formatting", () => {
  it("shows minutes and seconds, hours from an hour on", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(11.24)).toBe("00:11");
    expect(formatTime(3725)).toBe("01:02:05");
    expect(formatTime(Number.POSITIVE_INFINITY)).toBe("00:00");
    expect(formatTime(-1)).toBe("00:00");
  });

  it("shows sizes in megabytes with one decimal", () => {
    expect(formatMegabytes(495_752)).toBe("0.5 MB");
    expect(formatMegabytes(524_288_000)).toBe("500.0 MB");
    expect(formatMegabytes(Number.NaN)).toBe("");
  });
});

/** A canvas context that records what is filled with which colour. */
function recordingContext(): {
  context: CanvasRenderingContext2D;
  fills: string[];
  alphas: number[];
  rects: number[][];
  rectAlphas: number[];
} {
  const fills: string[] = [];
  const alphas: number[] = [];
  const rects: number[][] = [];
  const rectAlphas: number[] = [];
  let fillStyle = "";
  const context = {
    globalAlpha: 1,
    clearRect: () => {},
    beginPath: () => {},
    roundRect: () => {},
    fill: () => {
      fills.push(fillStyle);
      alphas.push(context.globalAlpha);
    },
    fillRect: (...args: number[]) => {
      fills.push(fillStyle);
      rects.push(args);
      rectAlphas.push(context.globalAlpha);
    },
    get fillStyle() {
      return fillStyle;
    },
    set fillStyle(value: string) {
      fillStyle = value;
    },
  };
  return { context: context as unknown as CanvasRenderingContext2D, fills, alphas, rects, rectAlphas };
}

const colors = { played: "played", unplayed: "unplayed", region: "region" };

const base: WaveformDrawing = {
  width: 60,
  height: 40,
  peaks: [0.5, 1],
  duration: 10,
  time: 5,
  stretches: [],
  region: null,
  colors,
};

describe("timeToX", () => {
  it("clamps to the audio and is 0 while the duration is unknown", () => {
    expect(timeToX(5, 10, 100)).toBe(50);
    expect(timeToX(20, 10, 100)).toBe(100);
    expect(timeToX(5, 0, 100)).toBe(0);
  });
});

describe("drawWaveform", () => {
  it("draws the played half of the bars in the played colour", () => {
    const { context, fills } = recordingContext();
    drawWaveform(context, base);
    const bars = fills.slice(0, 10);
    expect(bars.filter((fill) => fill === "played")).toHaveLength(5);
    expect(bars.filter((fill) => fill === "unplayed")).toHaveLength(5);
  });

  it("gives a bar the loudest peak it covers, so a short loud sound is not skipped", () => {
    const { context, fills } = recordingContext();
    // Four peaks, two bars (width 12 = 2 bars): the loud peak is the second of its bar's pair.
    const rects: number[][] = [];
    (context as unknown as { roundRect: (...args: number[]) => void }).roundRect = (...args) => {
      rects.push(args);
    };
    drawWaveform(context, { ...base, width: 12, height: 40, peaks: [0, 1, 0, 0], time: 0 });
    expect(fills).toHaveLength(2);
    // [x, y, width, height]: the first bar spans the loud peak (38 high), the second is the minimum.
    expect(rects[0]?.[3]).toBe(38);
    expect(rects[1]?.[3]).toBe(2);
  });

  it("draws the region first, over the full height, as a tint the bars stay visible on", () => {
    const { context, fills, rects, rectAlphas } = recordingContext();
    drawWaveform(context, { ...base, time: 0, region: { start: 2, end: 4 } });
    expect(fills[0]).toBe("region");
    expect(rects[0]).toEqual([12, 0, 12, 40]);
    // The region's alpha, written out; then the bars are drawn at full alpha again.
    expect(rectAlphas[0]).toBe(0.18);
    expect(context.globalAlpha).toBe(1);
  });

  it("draws a stretch's bars in its colour, played full and dimmed ahead", () => {
    const { context, fills, alphas, rects } = recordingContext();
    drawWaveform(context, {
      ...base,
      stretches: [
        { start: 0, end: 3, color: "blue" },
        { start: 3, end: 7, color: "purple" },
        { start: 7, end: 10, color: null },
      ],
    });
    // Bar centres at 0.25 s, 1.25 s, ... 9.25 s; 5 of 10 s played.
    expect(fills.slice(0, 10)).toEqual([
      "blue", "blue", "blue",
      "purple", "purple", "purple", "purple",
      "unplayed", "unplayed", "unplayed",
    ]);
    // The coloured bars ahead of the playhead are dimmed; the stretch without a colour keeps the
    // neutral track at full strength, so the seek bar stays at 3:1 against the surface.
    expect(alphas.slice(0, 10)).toEqual([
      1, 1, 1, 1, 1,
      UNPLAYED_STRETCH_ALPHA, UNPLAYED_STRETCH_ALPHA,
      1, 1, 1,
    ]);
    // Only the playhead is a rectangle: no strip under the bars.
    expect(rects).toEqual([[29.5, 0, 1, 40]]);
  });

  it("resolves a stretch's colour once per frame and leaves the given colours alone", () => {
    const { context, fills } = recordingContext();
    const resolveColor = vi.fn((color: string) => `resolved(${color})`);
    drawWaveform(context, {
      ...base,
      time: 0,
      stretches: [{ start: 0, end: 10, color: "var(--color-chart-1)" }],
      resolveColor,
    });
    // Ten bars, all unplayed ahead of the playhead at 0: the stretch's colour, dimmed.
    expect(fills.slice(0, 10)).toEqual(Array<string>(10).fill("resolved(var(--color-chart-1))"));
    expect(resolveColor).toHaveBeenCalledTimes(1);
    expect(resolveColor).toHaveBeenCalledWith("var(--color-chart-1)");
  });

  it("marks where one file ends and the next begins: a 1px line in the mark colour, no bar on it", () => {
    const { context, fills, rects } = recordingContext();
    drawWaveform(context, { ...base, time: 0, colors: { ...colors, mark: "mark" }, marks: [5] });
    // Ten bars of 6px; the mark at 5 of 10 s is x 30, where the sixth bar (x 30) would stand.
    expect(fills.filter((fill) => fill === "unplayed")).toHaveLength(9);
    expect(fills[9]).toBe("mark");
    expect(rects).toEqual([[29.5, 0, 1, 40]]);
  });

  it("draws no mark at the very start or end, nor while the length is unknown", () => {
    const { context, rects } = recordingContext();
    drawWaveform(context, { ...base, time: 0, marks: [0, 10] });
    drawWaveform(context, { ...base, time: 0, duration: 0, marks: [5] });
    expect(rects).toEqual([]);
  });

  // Oracle: the Codex review (10.12.2026) — an editable region shows its own playhead, so the canvas draws none.
  it("leaves the playhead line out when the caller shows its own", () => {
    const { context, rects } = recordingContext();
    drawWaveform(context, { ...base, playhead: false });
    expect(rects).toEqual([]);
  });

  it("draws bars without stretches as played and unplayed only", () => {
    const { context, fills, alphas } = recordingContext();
    drawWaveform(context, base);
    expect(new Set(fills.slice(0, 10))).toEqual(new Set(["played", "unplayed"]));
    // Both at full strength: the unplayed colour alone sets them apart, the track stays at 3:1.
    expect(new Set(alphas.slice(0, 10))).toEqual(new Set([1]));
  });
});

describe("resolveTokenColor", () => {
  it("reads a token from the element's own theme and leaves other colours as they are", () => {
    const element = document.createElement("div");
    element.style.setProperty("--color-chart-1", " #3b82f6 ");
    document.body.append(element);
    expect(resolveTokenColor(element, "var(--color-chart-1)")).toBe("#3b82f6");
    expect(resolveTokenColor(element, "rgb(1 2 3)")).toBe("rgb(1 2 3)");
    // A token that is not set stays as written, so a typo shows rather than vanishes.
    expect(resolveTokenColor(element, "var(--color-nope)")).toBe("var(--color-nope)");
    element.remove();
  });
});

describe("barStretchColors", () => {
  it("gives each bar the colour of the stretch at its centre, null in gaps and neutral stretches", () => {
    // 60 px over 10 s: ten bars, centres at 0.25 s, 1.25 s, ... 9.25 s.
    expect(
      barStretchColors(
        [
          { start: 0, end: 2, color: "a" },
          { start: 2.5, end: 4, color: null },
          { start: 5, end: 10, color: "b" },
        ],
        10,
        60,
      ),
    ).toEqual(["a", "a", null, null, null, "b", "b", "b", "b", "b"]);
  });

  it("takes the stretches in any order, a stretch ending where the next starts", () => {
    expect(
      barStretchColors(
        [
          { start: 5, end: 10, color: "b" },
          { start: 0, end: 5, color: "a" },
        ],
        10,
        60,
      ),
    ).toEqual([...Array<string>(5).fill("a"), ...Array<string>(5).fill("b")]);
  });

  it("keeps every bar neutral while the duration is unknown or without stretches", () => {
    expect(barStretchColors([{ start: 0, end: 5, color: "a" }], 0, 60)).toEqual(
      Array<null>(10).fill(null),
    );
    expect(barStretchColors([], 10, 60)).toEqual(Array<null>(10).fill(null));
  });
});

describe("barFill", () => {
  const tokens = { played: "played", unplayed: "unplayed" };

  it("draws a coloured bar at full strength once played and dimmed ahead of the playhead", () => {
    expect(barFill("red", true, tokens)).toEqual({ color: "red", alpha: 1 });
    expect(barFill("red", false, tokens)).toEqual({ color: "red", alpha: UNPLAYED_STRETCH_ALPHA });
    expect(UNPLAYED_STRETCH_ALPHA).toBeLessThan(1);
  });

  it("keeps the neutral colours for a bar without a stretch", () => {
    expect(barFill(null, true, tokens)).toEqual({ color: "played", alpha: 1 });
    // Oracle: DESIGN_SYSTEM.md §5 (3:1 for a control's track) and the developer's decision after the Codex
    // review (10.12.2026): the plain track is not dimmed, only a speaker's coloured stretch is.
    expect(barFill(null, false, tokens)).toEqual({ color: "unplayed", alpha: 1 });
  });
});

describe("stretchTitle", () => {
  const stretches = [
    { start: 0, end: 8.58, label: "Stimme 1" },
    { start: 8.58, end: 75, label: "Frau Becker" },
    { start: 80, end: 90 },
  ];

  it("names the stretch and its range under the pointer", () => {
    expect(stretchTitle(stretches, 3)).toBe("Stimme 1: 00:00 - 00:08");
    expect(stretchTitle(stretches, 8.58)).toBe("Frau Becker: 00:08 - 01:15");
  });

  it("is empty between stretches and for a stretch without a label", () => {
    expect(stretchTitle(stretches, 77)).toBe("");
    expect(stretchTitle(stretches, 85)).toBe("");
  });
});

// --- the audio element's source and length ---------------------------------------------------

/** A step of a player: its source now, and the metadata reported (`'reported'`) or not. */
type Step = [source: Blob | string | null, metadata?: "reported"];

/**
 * The lengths a player knows through these steps as `WaveformPlayer` tracks them: a new load per
 * source change, the media's `duration` once reported in the current load, `fallback` as the time
 * line's length of each file.
 */
function lengths(
  steps: readonly Step[],
  duration: number,
  fallback: (source: Blob | string) => number,
): number[] {
  let load: SourceLoad = { source: null, id: 0 };
  let media: MediaLength | null = null;
  return steps.map(([source, metadata]) => {
    load = nextLoad(load, source);
    if (metadata) media = { load: load.id, duration };
    return sourceLength(load, media, undefined, source ? fallback(source) : undefined);
  });
}

/** Where the player calls `onDuration`: whenever the length changes to a known one. */
function reports(known: readonly number[]): number[] {
  return known.flatMap((length, index) =>
    length > 0 && length !== (known[index - 1] ?? 0) ? [index] : [],
  );
}

const first = "https://audio.example/a";
const second = "https://audio.example/b";
/** The time line's length of each file: 30 s and 45 s. */
const saved = (source: Blob | string): number => (source === first ? 30 : 45);

describe("sourceLength", () => {
  it("takes the media's length, else the waveform's, else the time line's for a recording", () => {
    const load: SourceLoad = { source: new Blob(["x"]), id: 1 };
    expect(sourceLength(load, { load: 1, duration: 12 }, 11, 10)).toBe(12);
    expect(sourceLength(load, { load: 1, duration: Infinity }, 11, 10)).toBe(11);
    expect(sourceLength(load, { load: 1, duration: Infinity }, undefined, 10)).toBe(10);
    expect(sourceLength(load, { load: 1, duration: NaN }, undefined, 10)).toBe(10);
    // Media with a length of its own does not borrow the time line's.
    expect(sourceLength(load, { load: 1, duration: 0 }, undefined, 10)).toBe(0);
  });

  it("knows nothing before the media of this load reported, a waveform neither", () => {
    const load: SourceLoad = { source: new Blob(["x"]), id: 2 };
    expect(sourceLength(load, null, 11, 10)).toBe(0);
    expect(sourceLength(load, { load: 1, duration: 12 }, 11, 10)).toBe(0);
    expect(sourceLength({ source: null, id: 2 }, { load: 2, duration: 12 }, 11, 10)).toBe(0);
  });

  it("keeps a seek into the next file until its delayed URL loaded, after a recording", () => {
    const known = lengths(
      [[first], [first, "reported"], [null], [second], [second, "reported"]],
      Infinity,
      saved,
    );
    expect(known).toEqual([0, 30, 0, 0, 45]);
    expect(reports(known)).toEqual([1, 4]);
  });

  it("keeps a seek back into a file loaded before until it loaded again", () => {
    const known = lengths(
      [[first], [first, "reported"], [null], [first], [first, "reported"]],
      Infinity,
      saved,
    );
    expect(known).toEqual([0, 30, 0, 0, 30]);
    expect(reports(known)).toEqual([1, 4]);
  });
});

describe("nextLoad", () => {
  it("starts a load per change of the source, clearing it too, and keeps it otherwise", () => {
    const start: SourceLoad = { source: first, id: 1 };
    expect(nextLoad(start, first)).toBe(start);
    const cleared = nextLoad(start, null);
    expect(cleared).toEqual({ source: null, id: 2 });
    expect(nextLoad(cleared, first)).toEqual({ source: first, id: 3 });
  });
});
