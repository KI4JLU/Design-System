/**
 * The pure parts of `WaveformPlayer`: peaks, drawing, the audio element's load bookkeeping and
 * one-sound-at-a-time. No React, no network except `urlWaveform`; everything a test can reach
 * without a browser audio stack.
 */

// ---------------------------------------------------------------------------
// Peaks
// ---------------------------------------------------------------------------

/** Peaks per waveform. */
export const PEAK_RESOLUTION = 200;

/** Bars drawn while there is no decoded waveform (too large, not decodable, or still loading). */
export function placeholderPeaks(resolution = PEAK_RESOLUTION): number[] {
  return new Array<number>(resolution).fill(0.45);
}

/**
 * The loudest sample of each of `resolution` buckets, scaled so the loudest bucket is 1. A bucket
 * is sampled, not scanned in full: a preview does not need every sample. With several channels a
 * bucket is as loud as its loudest channel, so a voice recorded on one channel only still shows.
 */
export function computePeaks(
  channels: Float32Array | readonly Float32Array[],
  resolution = PEAK_RESOLUTION,
): number[] {
  const all = channels instanceof Float32Array ? [channels] : channels;
  const length = all[0]?.length ?? 0;
  const bucketSize = Math.max(1, Math.floor(length / resolution));
  const peaks = new Array<number>(resolution).fill(0);
  for (let bucket = 0; bucket < resolution; bucket++) {
    const start = bucket * bucketSize;
    const end = Math.min(start + bucketSize, length);
    const step = Math.max(1, Math.floor((end - start) / 64));
    let max = 0;
    for (const channel of all) {
      for (let index = start; index < end; index += step) {
        const value = Math.abs(channel[index] ?? 0);
        if (value > max) max = value;
      }
    }
    peaks[bucket] = max;
  }
  const loudest = Math.max(...peaks, 0.01);
  return peaks.map((peak) => peak / loudest);
}

/**
 * `resolution` peaks of the whole audio from finer ones, e.g. those a server computed: the loudest
 * of each stretch, scaled so the loudest is 1. Fewer peaks than `resolution` are stretched; none
 * give the placeholder.
 */
export function overviewPeaks(
  finePeaks: readonly number[],
  resolution = PEAK_RESOLUTION,
): number[] {
  if (finePeaks.length === 0) return placeholderPeaks(resolution);
  const peaks = new Array<number>(resolution).fill(0);
  for (let bucket = 0; bucket < resolution; bucket++) {
    const from = Math.floor((bucket * finePeaks.length) / resolution);
    const to = Math.max(from + 1, Math.floor(((bucket + 1) * finePeaks.length) / resolution));
    let max = 0;
    for (let index = from; index < to; index++) max = Math.max(max, finePeaks[index] ?? 0);
    peaks[bucket] = max;
  }
  const loudest = Math.max(...peaks, 0.01);
  return peaks.map((peak) => peak / loudest);
}

/**
 * One waveform of several files after each other (`WaveformPlaylist`), binned on their shared time
 * line: each of the `resolution` peaks covers the same stretch of time, so the waveform agrees with
 * the file marks and the seek positions, which are laid out by duration. A peak is the loudest of the
 * files' own peaks in its stretch (each file as loud as its own loudest); a file without peaks draws
 * the placeholder's there. A file of no length takes no time, so it draws nothing; with no length at
 * all each file takes an equal share.
 */
export function joinPeaks(
  parts: ReadonlyArray<{ peaks: readonly number[] | null; duration: number }>,
  resolution = PEAK_RESOLUTION,
): number[] {
  if (parts.length === 0) return placeholderPeaks(resolution);
  const known = parts.reduce((sum, part) => sum + Math.max(0, part.duration), 0);
  const lengths = parts.map((part) => (known > 0 ? Math.max(0, part.duration) : 1));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const placeholder = placeholderPeaks(resolution);
  const starts: number[] = [];
  lengths.reduce((start, length) => {
    starts.push(start);
    return start + length;
  }, 0);
  const joined = new Array<number>(resolution).fill(0);
  for (let bucket = 0; bucket < resolution; bucket++) {
    const from = (bucket * total) / resolution;
    const to = ((bucket + 1) * total) / resolution;
    let max = 0;
    parts.forEach((part, index) => {
      const length = lengths[index]!;
      const start = starts[index]!;
      if (length <= 0 || start >= to || start + length <= from) return;
      const source = part.peaks;
      if (!source || source.length === 0) {
        max = Math.max(max, placeholder[bucket] ?? 0);
        return;
      }
      const first = Math.min(source.length - 1, Math.floor(((Math.max(from, start) - start) / length) * source.length));
      const last = Math.max(first + 1, Math.ceil(((Math.min(to, start + length) - start) / length) * source.length));
      for (let peak = first; peak < Math.min(last, source.length); peak++) max = Math.max(max, source[peak] ?? 0);
    });
    joined[bucket] = max;
  }
  return joined;
}

export interface DecodedWaveform {
  /** Normalised peaks from 0 to 1. */
  peaks: readonly number[];
  /** Seconds; recordings often report no duration of their own, so the decoded one counts. */
  duration: number;
}

let sharedContext: AudioContext | null = null;

function audioContext(): AudioContext {
  sharedContext ??= new AudioContext();
  return sharedContext;
}

/** Decodes audio bytes with Web Audio; `null` when the browser cannot decode them. */
export async function decodeWaveform(bytes: ArrayBuffer): Promise<DecodedWaveform | null> {
  try {
    const buffer = await audioContext().decodeAudioData(bytes);
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, channel) =>
      buffer.getChannelData(channel),
    );
    return { peaks: computePeaks(channels), duration: buffer.duration };
  } catch {
    return null;
  }
}

/** The largest audio decoded for its waveform by default: decoding holds all of it as float32. */
export const DEFAULT_MAX_DECODE_BYTES = 100 * 1024 * 1024;

/** WebM, e.g. a meeting recording; by the MIME type, else by the file name. */
const WEBM_TYPE = /^(?:audio|video)\/webm\b/i;
const WEBM_NAME = /\.(?:webm|weba)$/i;

/** Types that tell nothing of the format, e.g. what a storage service answers for any file. */
const GENERIC_TYPE = /^(?:application|binary)\/(?:octet-stream|binary)\b/i;

/** The longest WebM decoded: 20 minutes of mono at 48 kHz are about 230 MB as float32. */
export const WEBM_DECODE_MAX_SECONDS = 20 * 60;

/**
 * Whether audio is decoded here for its waveform. Its bytes stay within `maxBytes`; WebM, in
 * addition, needs a known `duration` in seconds of at most `WEBM_DECODE_MAX_SECONDS`: a
 * recording's variable bitrate makes an hour of quiet meeting smaller than a megabyte.
 */
export function decodesLocally(
  { size, type = "", name = "" }: { size: number; type?: string; name?: string },
  duration?: number | null,
  maxBytes = DEFAULT_MAX_DECODE_BYTES,
): boolean {
  if (size > maxBytes) return false;
  // A type that names a format decides; none, or a generic one, leaves it to the file name.
  const webm = type && !GENERIC_TYPE.test(type) ? WEBM_TYPE.test(type) : WEBM_NAME.test(name);
  // Unknown, `Infinity` or `NaN`: not decoded.
  return !webm || (duration ?? Infinity) <= WEBM_DECODE_MAX_SECONDS;
}

// Decoded per file, so re-rendered lists do not decode again.
const blobCache = new WeakMap<Blob, Promise<DecodedWaveform | null>>();

/**
 * The waveform of a local file or recording of `duration` seconds, if known; `null` when it is not
 * decoded here (`decodesLocally`) or cannot be decoded.
 */
export function blobWaveform(
  blob: Blob,
  duration?: number | null,
  maxBytes = DEFAULT_MAX_DECODE_BYTES,
): Promise<DecodedWaveform | null> {
  if (!decodesLocally(blob, duration, maxBytes)) return Promise.resolve(null);
  let decoded = blobCache.get(blob);
  if (!decoded) {
    decoded = blob
      .arrayBuffer()
      .then(decodeWaveform, () => null);
    blobCache.set(blob, decoded);
  }
  return decoded;
}

/** The path of a URL, for its file extension; the URL itself when it is not one. */
function pathOf(url: string): string {
  try {
    return new URL(url, "http://localhost").pathname;
  } catch {
    return url;
  }
}

/**
 * The waveform of remote audio; `null` when it is larger than `maxBytes` (by its `Content-Length`
 * or while reading), is a WebM longer than `WEBM_DECODE_MAX_SECONDS` or of unknown `duration` (by
 * the response's type, else the URL's extension), is unreachable or not decodable. The request
 * carries the page's own cookies (same-origin, the browser's default), so audio behind a session
 * cookie decodes, and a public file on another origin (a CDN) decodes without credentialed CORS;
 * audio that needs a header or another origin's cookies is passed as a `Blob`, or as `peaks`
 * computed elsewhere.
 */
export async function urlWaveform(
  url: string,
  signal?: AbortSignal,
  maxBytes = DEFAULT_MAX_DECODE_BYTES,
  duration?: number | null,
): Promise<DecodedWaveform | null> {
  let response: Response;
  try {
    response = await fetch(url, { signal, credentials: "same-origin" });
  } catch {
    return null;
  }
  if (!response.ok || !response.body) return null;
  const declared = Number(response.headers.get("Content-Length"));
  const decodes = decodesLocally(
    {
      size: Number.isFinite(declared) ? declared : 0,
      type: response.headers.get("Content-Type") ?? "",
      name: pathOf(url),
    },
    duration,
    maxBytes,
  );
  if (!decodes) {
    await response.body.cancel().catch(() => {});
    return null;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    // A source replaced while the body is read aborts the read, and a network failure ends it.
    return null;
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return decodeWaveform(bytes.buffer);
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

/** `mm:ss`, or `hh:mm:ss` from an hour on; anything not a time shows `00:00`. */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const rest = String(Math.floor(seconds % 60)).padStart(2, "0");
  return hours > 0 ? `${String(hours).padStart(2, "0")}:${minutes}:${rest}` : `${minutes}:${rest}`;
}

/** A file size in megabytes with one decimal (`12.3 MB`); empty for anything not a size. */
export function formatMegabytes(bytes: number): string {
  return Number.isFinite(bytes) ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : "";
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

/** The colours a waveform is drawn in, as CSS colour values (read from the tokens at draw time). */
export interface WaveformColors {
  played: string;
  unplayed: string;
  region: string;
  /** The line where one file of a joined time line ends and the next begins (`marks`). */
  mark?: string;
}

/** A stretch of the audio drawn in its own colour, e.g. one speaker's turn. */
export interface WaveformStretch {
  /** Seconds. */
  start: number;
  end: number;
  /**
   * A CSS colour value, or a token as `var(--color-chart-1)` (resolved when drawn, so the theme
   * applies); `null` keeps the bars of the stretch neutral.
   */
  color: string | null;
  /** Names the stretch in the hover text, with its times. */
  label?: string;
}

export interface WaveformDrawing {
  width: number;
  height: number;
  peaks: readonly number[];
  /** Seconds; 0 while unknown, which draws everything unplayed. */
  duration: number;
  time: number;
  /** Coloured stretches, in seconds; `color: null` and the gaps keep the neutral bars. */
  stretches: readonly WaveformStretch[];
  region: { start: number; end: number } | null;
  colors: WaveformColors;
  /**
   * Seconds where one part of the time line ends and the next begins (the files of a
   * `WaveformPlaylist`): a thin line in `colors.mark`, with no bar on it.
   */
  marks?: readonly number[];
  /**
   * Turns a stretch's colour into one the canvas takes, e.g. `resolveTokenColor` for a token.
   * Called once per distinct colour and frame; `colors` are used as given.
   */
  resolveColor?: (color: string) => string;
  /** Draws the thin playhead line; `false` when the caller shows its own (an editable region's). */
  playhead?: boolean;
}

/** A colour the canvas cannot take as is: `var(--color-chart-1)`, with no fallback. */
const TOKEN_COLOR = /^var\(\s*(--[\w-]+)\s*\)$/;

/**
 * The value of the token a colour names (`var(--color-chart-1)`) as `element` sees it, so the
 * theme in force applies; any other colour is returned unchanged. A canvas cannot resolve `var()`
 * itself.
 */
export function resolveTokenColor(element: Element, color: string): string {
  const token = TOKEN_COLOR.exec(color);
  if (!token) return color;
  return getComputedStyle(element).getPropertyValue(token[1]!).trim() || color;
}

/** Bar width and gap. */
const BAR = 3;
const GAP = 3;
/** Pixels from one bar to the next; one peak per bar is drawn as is. */
export const BAR_STEP = BAR + GAP;
/**
 * Strength of a coloured stretch's bars ahead of the playhead (the plain track stays full, at 3:1), so the played
 * ones still stand out. Dimmed by strength, not by another colour, so both themes keep their token.
 */
export const UNPLAYED_STRETCH_ALPHA = 0.4;

/** How strongly a highlighted region tints the bars' background. */
export const REGION_ALPHA = 0.18;

/** How many bars fit the width; one at least. */
export function barCount(width: number): number {
  return Math.max(1, Math.floor(width / BAR_STEP));
}

/** The x position of a time, or 0 while the duration is unknown. */
export function timeToX(seconds: number, duration: number, width: number): number {
  if (duration <= 0) return 0;
  return (Math.min(Math.max(seconds, 0), duration) / duration) * width;
}

/**
 * Each bar's stretch colour: that of the stretch at the bar's centre, `null` where no coloured
 * stretch is, which keeps the bar neutral; all `null` while the duration is unknown.
 */
export function barStretchColors(
  stretches: readonly WaveformStretch[],
  duration: number,
  width: number,
): (string | null)[] {
  const count = barCount(width);
  const colors = Array<string | null>(count).fill(null);
  if (duration <= 0 || stretches.length === 0) return colors;
  // One sweep over the stretches by start, as the bars go left to right: a long transcript has
  // many stretches, and this runs on every frame while playing.
  const sorted = [...stretches].sort((a, b) => a.start - b.start);
  let next = 0;
  for (let index = 0; index < count; index++) {
    const time = ((index * BAR_STEP + BAR / 2) / width) * duration;
    while (next < sorted.length && sorted[next]!.end <= time) next++;
    const stretch = sorted[next];
    if (stretch && stretch.start <= time && stretch.color !== null) {
      colors[index] = stretch.color;
    }
  }
  return colors;
}

/**
 * How one bar is filled: played in its stretch's colour or the played colour at full strength;
 * ahead of the playhead the stretch's colour dimmed, or the unplayed colour for a bar without one.
 */
export function barFill(
  stretchColor: string | null,
  played: boolean,
  colors: Pick<WaveformColors, "played" | "unplayed">,
): { color: string; alpha: number } {
  if (played) return { color: stretchColor ?? colors.played, alpha: 1 };
  return stretchColor
    ? { color: stretchColor, alpha: UNPLAYED_STRETCH_ALPHA }
    : { color: colors.unplayed, alpha: 1 };
}

/** The stretch that contains `time`, if any. */
export function stretchAt<T extends { start: number; end: number }>(
  stretches: readonly T[],
  time: number,
): T | undefined {
  return stretches.find((one) => time >= one.start && time < one.end);
}

/**
 * The hover text of a stretch at a time: `<label>: mm:ss - mm:ss` of the stretch under the
 * pointer, `''` where there is none or it has no label.
 */
export function stretchTitle(
  stretches: ReadonlyArray<{ start: number; end: number; label?: string }>,
  time: number,
): string {
  const stretch = stretchAt(stretches, time);
  return stretch?.label
    ? `${stretch.label}: ${formatTime(stretch.start)} - ${formatTime(stretch.end)}`
    : "";
}

/**
 * Draws bars resampled from the peaks, the played part in the played colour, a highlighted region
 * behind them and a thin playhead. A coloured stretch draws its bars in its colour (`barFill`).
 */
export function drawWaveform(context: CanvasRenderingContext2D, drawing: WaveformDrawing): void {
  const { width, height, peaks, duration, time, stretches, region, colors, resolveColor, marks = [], playhead = true } =
    drawing;
  context.clearRect(0, 0, width, height);
  // A handful of distinct colours serve all bars: resolve each once per frame.
  const resolved = new Map<string, string>();
  const resolve = (color: string): string => {
    if (!resolveColor) return color;
    let value = resolved.get(color);
    if (value === undefined) {
      value = resolveColor(color);
      resolved.set(color, value);
    }
    return value;
  };

  if (region && duration > 0) {
    const start = timeToX(region.start, duration, width);
    context.fillStyle = colors.region;
    // A tint: the bars and the playhead, drawn in the accent too, stay visible on it.
    context.globalAlpha = REGION_ALPHA;
    context.fillRect(start, 0, Math.max(1, timeToX(region.end, duration, width) - start), height);
    context.globalAlpha = 1;
  }

  const progressX = timeToX(time, duration, width);
  const count = barCount(width);
  const stretchColors = barStretchColors(stretches, duration, width);
  const center = height / 2;
  // A mark stands alone: the bars it would touch are left out, so the line does not cut through one.
  const markXs = duration > 0 ? marks.filter((mark) => mark > 0 && mark < duration).map((mark) => timeToX(mark, duration, width)) : [];
  for (let index = 0; index < count; index++) {
    // More peaks than bars: the bar takes the loudest it covers, or a short loud sound vanishes.
    const from = Math.floor((index / count) * peaks.length);
    const to = Math.max(from + 1, Math.floor(((index + 1) / count) * peaks.length));
    let peak = 0;
    for (let at = from; at < to; at++) peak = Math.max(peak, peaks[at] ?? 0);
    const barHeight = Math.max(2, peak * (height - 2));
    const x = index * BAR_STEP;
    if (markXs.some((markX) => x - GAP < markX && markX < x + BAR + GAP)) continue;
    const stretchColor = stretchColors[index] ?? null;
    const fill = barFill(
      stretchColor === null ? null : resolve(stretchColor),
      x + BAR / 2 <= progressX,
      colors,
    );
    context.fillStyle = fill.color;
    context.globalAlpha = fill.alpha;
    context.beginPath();
    context.roundRect(x, center - barHeight / 2, BAR, barHeight, BAR / 2);
    context.fill();
    context.globalAlpha = 1;
  }

  if (markXs.length > 0) {
    context.fillStyle = colors.mark ?? colors.unplayed;
    for (const markX of markXs) context.fillRect(Math.round(markX) - 0.5, 0, 1, height);
  }

  if (playhead && progressX > 0) {
    context.fillStyle = colors.played;
    context.fillRect(progressX - 0.5, 0, 1, height);
  }
}

// ---------------------------------------------------------------------------
// The audio element's source and length
// ---------------------------------------------------------------------------

/**
 * One lifetime of the audio element's source: every source it is given, `null` (cleared) too,
 * starts a new load, also when an earlier source comes back.
 */
export interface SourceLoad {
  source: Blob | string | null;
  id: number;
}

/** The length the audio element reported in one load; `Infinity` for recordings. */
export interface MediaLength {
  load: number;
  duration: number;
}

/** The load for `source`: the current one while the source stays, else the next. */
export function nextLoad(current: SourceLoad, source: Blob | string | null): SourceLoad {
  return current.source === source ? current : { source, id: current.id + 1 };
}

/**
 * The length of the current load's source in seconds once its media reported metadata, `0`
 * before: the media's own, else the decoded waveform's, else `fallback` (e.g. a time line's length
 * of this file) when the media reports none, as recordings may. Metadata of an earlier load does
 * not count, also not of the same source, so a player whose file is switched or reloaded knows no
 * length, and is not seeked, until this load's metadata arrived.
 */
export function sourceLength(
  load: SourceLoad,
  media: MediaLength | null,
  waveformDuration: number | undefined,
  fallback: number | undefined,
): number {
  if (!load.source || media?.load !== load.id) return 0;
  const known = Number.isFinite(media.duration);
  return (known ? media.duration : 0) || waveformDuration || (known ? 0 : (fallback ?? 0));
}

// ---------------------------------------------------------------------------
// One sound at a time
// ---------------------------------------------------------------------------

/** The element that played last. */
let current: HTMLMediaElement | null = null;

/**
 * One sound at a time across the page: call it when `element` starts playing, and whatever else
 * plays (another player, a sample) pauses. `WaveformPlayer` calls it for its own audio.
 */
export function playExclusively(element: HTMLMediaElement): void {
  if (current && current !== element && !current.paused) current.pause();
  current = element;
}
