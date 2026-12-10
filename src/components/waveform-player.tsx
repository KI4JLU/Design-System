import * as React from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "../lib/utils";
import {
  DEFAULT_MAX_DECODE_BYTES,
  blobWaveform,
  decodesLocally,
  drawWaveform,
  formatMegabytes,
  formatTime,
  nextLoad,
  placeholderPeaks,
  playExclusively,
  resolveTokenColor,
  sourceLength,
  stretchAt,
  stretchTitle,
  urlWaveform,
  type DecodedWaveform,
  type MediaLength,
  type SourceLoad,
  type WaveformColors,
  type WaveformStretch,
} from "../lib/waveform";
import { Button } from "./button";

/**
 * A waveform that is its own seek bar: play/pause, the waveform (pointer and keyboard), the time,
 * bars in a stretch's colour where `stretches` are given (e.g. one colour per speaker), and a
 * highlighted region.
 *
 * Follows the contract of AI Elements' `audio-player` (a `<audio>` element behind a play button and a
 * time range, controlled from outside through a handle) but could not import it: that one is a
 * media-chrome control bar with no waveform, no coloured stretches and no region, and the DS does
 * not ship media-chrome. No registry has a waveform player (`npx shadcn@latest add
 * @ai-elements/waveform` does not exist).
 *
 * Local files play from an object URL; remote audio from its URL. Audio `decodesLocally` refuses
 * (too large, or WebM of unknown or long duration) is not decoded: pass `waveform` computed
 * elsewhere, else the placeholder bars are drawn and the audio plays either way. Audio that needs
 * a request header is passed as a `Blob` (or an object URL), because a plain URL is fetched with
 * the page's cookies only.
 *
 * All labels are props (`labels`), German by default.
 */

/** The texts of the player; every one is replaceable for another language. */
export interface WaveformPlayerLabels {
  play: string;
  pause: string;
  /** Names the seek bar of the audio called `name`. */
  seek: (name: string) => string;
  /** Names the seek bar when the audio has no name. */
  seekUnnamed: string;
  /** The seek bar's spoken value, e.g. `01:05 von 08:30`. */
  time: (current: string, total: string) => string;
  /** Shown below the player when the audio's waveform could not be drawn. */
  waveformUnavailable: string;
  /** Names the handle at the start of an editable region (`onRegionChange`). */
  regionStart?: string;
  /** Names the handle at the end of an editable region (`onRegionChange`). */
  regionEnd?: string;
}

const DEFAULT_LABELS: Required<WaveformPlayerLabels> = {
  play: "Abspielen",
  pause: "Pause",
  seek: (name) => `Position in ${name}`,
  seekUnnamed: "Position",
  time: (current, total) => `${current} von ${total}`,
  waveformUnavailable: "Die Wellenform ist nicht verfügbar.",
  regionStart: "Anfang des Ausschnitts",
  regionEnd: "Ende des Ausschnitts",
};

/** The shortest region the handles leave, in seconds. */
const MIN_REGION = 1;

/**
 * A time line the bar shows and seeks instead of this audio's own, e.g. one waveform over several
 * source files: its peaks, length and playhead, in its own seconds, as are the `stretches`; a seek
 * by pointer or keys goes to `onSeek`.
 */
export interface WaveformTimeline {
  /** `null` draws the placeholder bars. */
  peaks: readonly number[] | null;
  duration: number;
  time: number;
  onSeek: (seconds: number) => void;
  /** This audio's length when its media reports none (recordings), e.g. its file's saved range. */
  sourceDuration?: number;
  /**
   * The files the time line is made of, in order and in its seconds (`WaveformPlaylist`): a thin
   * line in a divider's colour marks where one ends and the next begins, and the pointer's hover text
   * and the slider's spoken value name the file at the time. Two at least; one draws no line.
   */
  parts?: readonly WaveformTimelinePart[];
}

/** One file of a time line over several (`WaveformTimeline.parts`). */
export interface WaveformTimelinePart {
  start: number;
  end: number;
  /** The file's name. */
  label: string;
}

/** A highlighted window, e.g. the sample being edited. */
export interface WaveformRegion {
  start: number;
  end: number;
}

/** What a page can do with a player besides its own controls. */
export interface WaveformPlayerHandle {
  play: () => Promise<void>;
  pause: () => void;
  /** Jumps to a time in seconds, clamped to the audio. */
  seek: (seconds: number) => void;
  /** Plays from `start` and pauses at `end`, e.g. one block or sample. */
  playRange: (start: number, end: number) => Promise<void>;
  currentTime: () => number;
  /** The audio element, e.g. to share it with a recorder. */
  audio: () => HTMLAudioElement | null;
}

export interface WaveformPlayerProps {
  /** A local file or recording, or an audio URL; `null` shows an empty player. */
  source: Blob | string | null;
  /**
   * Shown above the waveform and names the seek bar; for audio by URL its extension also tells
   * whether it is decoded here (`decodesLocally`).
   */
  name?: string;
  /** Shown before the name on its line, e.g. the kind of source the audio came from. */
  icon?: React.ReactNode;
  /** Size in bytes, shown and checked against the decode limit; a blob's own size by default. */
  size?: number;
  /**
   * Seconds, for audio that names no duration of its own (recorded WebM); WebM is decoded here
   * only with one (`decodesLocally`).
   */
  knownDuration?: number;
  /**
   * A waveform computed elsewhere, e.g. by a server for audio too large to decode here. When given
   * it is drawn and nothing is decoded.
   */
  waveform?: DecodedWaveform | null;
  /** The largest audio decoded for its waveform. Default 100 MB. */
  maxDecodeBytes?: number;
  /** Stretches of the audio drawn in their own colour (one per speaker turn, say). */
  stretches?: readonly WaveformStretch[];
  region?: WaveformRegion | null;
  /**
   * Makes the `region` editable: two handles on its edges, dragged or moved by the arrow keys
   * (1 s, Page Up/Down 10 s, Home/End to the bounds), each reporting the new region here; the
   * play button then plays the region, and a line in the text colour marks where it plays (ki-chat's
   * sample editor). Not with a `timeline`.
   */
  onRegionChange?: (region: WaveformRegion) => void;
  /** Shows and seeks another time line than the audio's own; nothing is decoded then. */
  timeline?: WaveformTimeline;
  /** Hides the line with name, size and time, for players that show them elsewhere. */
  compact?: boolean;
  /**
   * `default`: the player on its own (a result page). `dense`: one row of a list of files (ki-chat's
   * upload list): the name bold, size and time small and apart from it, a 36px play button and a
   * 32px waveform, so a row stays low.
   */
  density?: "default" | "dense";
  /** Shown after the waveform on its line, e.g. the row's actions; wraps below where narrow. */
  trailing?: React.ReactNode;
  /**
   * Shown under the waveform, exactly as wide as it (not under the play button), e.g. a region's start
   * and end fields, as ki-chat's sample editor. The play button then stands centred beside both.
   */
  below?: React.ReactNode;
  onTimeUpdate?: (seconds: number) => void;
  onPlayingChange?: (playing: boolean) => void;
  /**
   * The duration once known, from the media or the decoded waveform, and only after the media of
   * the current source reported its metadata, so a seek waiting for it lands on that source.
   */
  onDuration?: (seconds: number) => void;
  labels?: Partial<WaveformPlayerLabels>;
  className?: string;
}

/** Seconds the arrow keys move, and Page Up and Page Down. */
const SEEK_STEP = 5;
const SEEK_PAGE = 30;

function cssColor(element: Element, name: string): string {
  return getComputedStyle(element).getPropertyValue(name).trim();
}

/** `HTMLMediaElement.HAVE_METADATA`: the length is known and a position can be set. */
const HAVE_METADATA = 1;

const WaveformPlayer = React.forwardRef<WaveformPlayerHandle, WaveformPlayerProps>(
  (
    {
      source,
      name,
      icon,
      size,
      knownDuration: givenDuration,
      waveform: givenWaveform,
      maxDecodeBytes = DEFAULT_MAX_DECODE_BYTES,
      stretches,
      region,
      onRegionChange,
      timeline,
      compact = false,
      density = "default",
      trailing,
      below,
      onTimeUpdate,
      onPlayingChange,
      onDuration,
      labels,
      className,
    },
    ref,
  ) => {
    const text: Required<WaveformPlayerLabels> = { ...DEFAULT_LABELS, ...labels };
    const audioRef = React.useRef<HTMLAudioElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const barRef = React.useRef<HTMLDivElement>(null);
    /** An editable region's own playhead: moved by the draw loop, so it is the only one and follows every frame. */
    const playheadRef = React.useRef<HTMLSpanElement>(null);
    const [decoded, setDecoded] = React.useState<{
      source: Blob | string;
      waveform: DecodedWaveform | null;
    } | null>(null);
    /**
     * The audio element's current load, a new one with every change of the source, clearing it
     * too: what an earlier load reported no longer counts, also when its source comes back.
     */
    const [load, setLoad] = React.useState<SourceLoad>({ source, id: 0 });
    const currentLoad = nextLoad(load, source);
    if (currentLoad !== load) setLoad(currentLoad);
    /** What the media reported in a load; `null` while the element loads anew. */
    const [media, setMedia] = React.useState<MediaLength | null>(null);
    /** The load the audio element was last given, which its metadata belongs to. */
    const loading = React.useRef(0);
    const [time, setTime] = React.useState(0);
    const [playing, setPlaying] = React.useState(false);
    const rangeEnd = React.useRef<number | null>(null);
    const seeking = React.useRef(false);
    const byteSize = size ?? (source instanceof Blob ? source.size : undefined);
    // Remote audio of unknown size is held to the limit while it loads (`urlWaveform`).
    const local = decodesLocally(
      { size: byteSize ?? 0, type: source instanceof Blob ? source.type : undefined, name },
      givenDuration,
      maxDecodeBytes,
    );
    // A waveform decoded for an earlier source no longer counts; one given wins over decoding.
    const waveform = givenWaveform ?? (decoded?.source === source ? decoded.waveform : null);
    const external = timeline !== undefined;
    // Read at draw time, so the playhead follows without drawing anew on every render.
    const shownTimeline = React.useRef(timeline);
    React.useLayoutEffect(() => {
      shownTimeline.current = timeline;
    });

    // Local audio plays from an object URL that lives as long as the source.
    React.useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;
      const { source: loaded, id } = load;
      loading.current = id;
      if (!loaded) {
        audio.removeAttribute("src");
        audio.load();
        return;
      }
      const url = loaded instanceof Blob ? URL.createObjectURL(loaded) : loaded;
      audio.src = url;
      return () => {
        if (loaded instanceof Blob) URL.revokeObjectURL(url);
      };
    }, [load]);

    React.useEffect(() => {
      if (!source || external || givenWaveform || !local) return;
      const controller = new AbortController();
      const decoding =
        source instanceof Blob
          ? blobWaveform(source, givenDuration, maxDecodeBytes)
          : urlWaveform(source, controller.signal, maxDecodeBytes, givenDuration);
      void decoding.then((result) => {
        if (!controller.signal.aborted) setDecoded({ source, waveform: result });
      });
      return () => controller.abort();
    }, [givenDuration, givenWaveform, local, source, external, maxDecodeBytes]);

    const knownDuration = sourceLength(
      currentLoad,
      media,
      waveform?.duration,
      timeline?.sourceDuration ?? givenDuration,
    );
    // The latest callback is called when the length changes, not when its identity does (an inline
    // function is new on every render of the parent).
    const onDurationRef = React.useRef(onDuration);
    React.useLayoutEffect(() => {
      onDurationRef.current = onDuration;
    });
    React.useEffect(() => {
      if (knownDuration > 0) onDurationRef.current?.(knownDuration);
    }, [knownDuration]);

    const draw = React.useCallback(() => {
      const canvas = canvasRef.current;
      const bar = barRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !bar || !context) return;
      const width = bar.clientWidth;
      const height = bar.clientHeight;
      if (width === 0 || height === 0) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      // The tokens, read at draw time so light and dark themes both apply.
      const colors: WaveformColors = {
        played: cssColor(bar, "--color-primary"),
        // The only track before playing: a divider's token (`--color-outline-variant`) is too faint.
        unplayed: cssColor(bar, "--color-outline"),
        // The accent as a tint (`REGION_ALPHA`): `--color-primary-container` equals it in the
        // light theme, which would hide the bars and the playhead inside the region.
        region: cssColor(bar, "--color-primary"),
        // Where one file ends and the next begins: at the track's own strength (3:1), not a divider's.
        mark: cssColor(bar, "--color-outline"),
      };
      const shown = shownTimeline.current;
      const duration = shown ? shown.duration : knownDuration;
      const time = shown ? shown.time : (audioRef.current?.currentTime ?? 0);
      const ownPlayhead = playheadRef.current;
      if (ownPlayhead) {
        const share = duration > 0 ? Math.min(100, Math.max(0, (time / duration) * 100)) : 0;
        ownPlayhead.style.left = `${share}%`;
      }
      drawWaveform(context, {
        width,
        height,
        peaks: (shown ? shown.peaks : waveform?.peaks) ?? placeholderPeaks(),
        duration,
        time,
        playhead: !ownPlayhead,
        stretches: stretches ?? [],
        region: region ?? null,
        marks: shown?.parts && shown.parts.length > 1 ? shown.parts.slice(1).map((part) => part.start) : [],
        colors,
        // A stretch may name a token (`var(--color-chart-1)`); the canvas needs its value.
        resolveColor: (color) => resolveTokenColor(bar, color),
      });
    }, [waveform, knownDuration, stretches, region]);

    React.useEffect(() => {
      draw();
      const bar = barRef.current;
      if (!bar) return;
      const observer = new ResizeObserver(() => draw());
      observer.observe(bar);
      return () => observer.disconnect();
    }, [draw]);

    // Pixels do not follow the tokens: a paused waveform is drawn anew when the theme, the style or
    // the accent changes (an attribute of the root, or the system's light/dark).
    React.useEffect(() => {
      const root = document.documentElement;
      const observer = new MutationObserver(() => draw());
      observer.observe(root, { attributes: true });
      const scheme = window.matchMedia?.("(prefers-color-scheme: dark)");
      const onScheme = (): void => draw();
      scheme?.addEventListener?.("change", onScheme);
      return () => {
        observer.disconnect();
        scheme?.removeEventListener?.("change", onScheme);
      };
    }, [draw]);

    // Another time line is drawn whenever it changes.
    React.useEffect(() => {
      if (external) draw();
    }, [external, timeline?.peaks, timeline?.duration, timeline?.time, timeline?.parts, draw]);

    /** Pauses at the end of the range being played, if the audio reached it. */
    const stopAtRangeEnd = React.useCallback((audio: HTMLAudioElement | null): void => {
      if (audio && rangeEnd.current !== null && audio.currentTime >= rangeEnd.current) {
        rangeEnd.current = null;
        audio.pause();
      }
    }, []);

    // While playing, the playhead moves every frame and a range stops at its end.
    React.useEffect(() => {
      if (!playing) return;
      let frame = 0;
      const tick = (): void => {
        stopAtRangeEnd(audioRef.current);
        draw();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }, [playing, draw, stopAtRangeEnd]);

    /** Settles the range request that waits for metadata, without playing; none while it is `null`. */
    const pending = React.useRef<(() => void) | null>(null);
    const cancelPending = React.useCallback(() => {
      pending.current?.();
      pending.current = null;
    }, []);

    React.useEffect(() => {
      const audio = audioRef.current;
      return () => {
        cancelPending();
        audio?.pause();
      };
    }, [cancelPending]);

    const seek = React.useCallback(
      (seconds: number) => {
        const audio = audioRef.current;
        if (!audio || !knownDuration) return;
        audio.currentTime = Math.min(Math.max(0, seconds), knownDuration);
        setTime(audio.currentTime);
        onTimeUpdate?.(audio.currentTime);
        draw();
      },
      [knownDuration, onTimeUpdate, draw, setTime],
    );

    const play = React.useCallback(async () => {
      try {
        await audioRef.current?.play();
      } catch {
        // Refused (no user gesture, unsupported source); the button stays on play.
      }
    }, []);

    const pause = React.useCallback(() => {
      // A range still waiting for its metadata must not start after a pause.
      cancelPending();
      audioRef.current?.pause();
    }, [cancelPending]);

    React.useImperativeHandle(
      ref,
      () => ({
        play: () => {
          cancelPending();
          rangeEnd.current = null;
          return play();
        },
        pause,
        seek,
        playRange: async (start, end) => {
          // A newer request supersedes one still waiting.
          cancelPending();
          const audio = audioRef.current;
          if (!audio) return;
          // Nothing can arrive for an empty player or a source that failed: do not wait for it.
          if (!audio.getAttribute("src") || audio.error) return;
          const asked = loading.current;
          // Before its metadata a position cannot be set: the excerpt would start at 0.
          if (audio.readyState < HAVE_METADATA) {
            const loaded = await new Promise<boolean>((resolve) => {
              const finish = (ok: boolean) => {
                audio.removeEventListener("loadedmetadata", onLoaded);
                audio.removeEventListener("error", onError);
                audio.removeEventListener("emptied", onEmptied);
                if (pending.current === cancel) pending.current = null;
                resolve(ok);
              };
              const onLoaded = () => finish(true);
              const onError = () => finish(false);
              // The source was replaced or cleared: the request is for audio that is gone.
              const onEmptied = () => finish(false);
              // Paused, superseded or unmounted meanwhile.
              const cancel = () => finish(false);
              pending.current = cancel;
              audio.addEventListener("loadedmetadata", onLoaded);
              audio.addEventListener("error", onError);
              audio.addEventListener("emptied", onEmptied);
            });
            if (!loaded) return;
          }
          // The element is reused: the metadata that ended the wait may be another file's.
          if (loading.current !== asked) return;
          const length = Number.isFinite(audio.duration) ? audio.duration : Infinity;
          audio.currentTime = Math.min(Math.max(0, start), length);
          setTime(audio.currentTime);
          onTimeUpdate?.(audio.currentTime);
          rangeEnd.current = end;
          await play();
        },
        currentTime: () => audioRef.current?.currentTime ?? 0,
        audio: () => audioRef.current,
      }),
      [play, pause, seek, onTimeUpdate, cancelPending],
    );

    // The bar's time line: the audio's own, or the one given.
    const barDuration = timeline ? timeline.duration : knownDuration;
    const barTime = timeline ? timeline.time : time;
    const seekBar = (seconds: number): void => {
      if (!source) return;
      if (timeline) timeline.onSeek(Math.min(Math.max(0, seconds), timeline.duration));
      else seek(seconds);
    };

    const pointerTime = (event: React.PointerEvent<HTMLDivElement>): number | null => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0) return null;
      return Math.min(Math.max(0, (event.clientX - rect.left) / rect.width), 1) * barDuration;
    };

    const seekToPointer = (event: React.PointerEvent<HTMLDivElement>): void => {
      const target = pointerTime(event);
      if (target !== null) seekBar(target);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
      const current = timeline ? timeline.time : (audioRef.current?.currentTime ?? 0);
      const target = {
        ArrowLeft: current - SEEK_STEP,
        ArrowDown: current - SEEK_STEP,
        ArrowRight: current + SEEK_STEP,
        ArrowUp: current + SEEK_STEP,
        PageDown: current - SEEK_PAGE,
        PageUp: current + SEEK_PAGE,
        Home: 0,
        End: barDuration,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      seekBar(target);
    };

    // The same time line as the bar: its own, or the one given.
    const timeLabel = `${formatTime(barTime)} / ${formatTime(barDuration)}`;
    // Who speaks at the playhead: read out with the position and shown, not only a pointer's tooltip.
    const stretchLabel = (stretches && stretchAt(stretches, barTime)?.label) || "";
    // The file at the playhead of a time line over several: said with the position, as the speaker is.
    const parts = timeline?.parts && timeline.parts.length > 1 ? timeline.parts : null;
    const partLabel = (parts && (stretchAt(parts, barTime) ?? parts[parts.length - 1])?.label) || "";
    const dense = density === "dense";
    // The region's handles: only on the audio's own time line, once its length is known.
    const editable = Boolean(onRegionChange) && !timeline && barDuration > 0;
    const nameText = dense ? (
      // A list row: the name carries the row, its size is a small note beside it.
      <span className="flex min-w-0 items-baseline gap-1.5">
        <span className="min-w-0 truncate font-bold leading-tight text-on-surface">{name}</span>
        {byteSize !== undefined ? (
          <span className="shrink-0 text-[11px] font-semibold">{formatMegabytes(byteSize)}</span>
        ) : null}
      </span>
    ) : (
      <span className="min-w-0 truncate">
        {name}
        {byteSize !== undefined ? ` · ${formatMegabytes(byteSize)}` : null}
      </span>
    );
    const playLabel = playing ? text.pause : text.play;

    return (
      <div
        data-slot="waveform-player"
        className={cn("flex min-w-0 flex-col gap-2 text-sm text-on-surface-variant", className)}
      >
        {compact ? null : (
          // With an icon the texts are centred on it; they share one type, so they stay level.
          <div
            className={cn(
              "flex min-w-0 justify-between gap-3",
              icon ? "items-center" : "items-baseline",
            )}
          >
            {icon ? (
              <span className="flex min-w-0 items-center gap-2">
                {icon}
                {nameText}
              </span>
            ) : (
              nameText
            )}
            <span aria-hidden="true" className={cn("shrink-0 tabular-nums", dense && "text-[11px] font-semibold")}>
              {stretchLabel ? `${stretchLabel} · ${timeLabel}` : timeLabel}
            </span>
          </div>
        )}
        <div className={cn("flex min-w-0 items-center gap-3", trailing && "flex-wrap")}>
          <Button
            type="button"
            variant="default"
            size="icon"
            // A circle, as media players draw their play button (ki-chat's transcript page among them): the
            // player's own, like the composer's circles. Other icon buttons stay rounded squares.
            className={cn("rounded-full", dense && "size-9 p-0")}
            aria-label={playLabel}
            title={playLabel}
            disabled={!source}
            onClick={() => {
              if (playing) pause();
              else if (editable && region) {
                // An editable region plays itself: from its start to its end (the length is known here).
                cancelPending();
                const audio = audioRef.current;
                if (!audio) return;
                audio.currentTime = region.start;
                setTime(region.start);
                rangeEnd.current = region.end;
                void play();
              }
              else {
                cancelPending();
                rangeEnd.current = null;
                void play();
              }
            }}
          >
            {playing ? (
              <Pause aria-hidden="true" className="size-4 fill-current" />
            ) : (
              <Play aria-hidden="true" className="size-4 fill-current" />
            )}
          </Button>
          {/* The waveform canvas is the seek bar; its focus ring comes from the tokens. The handles of an
              editable region stand beside it, over it, not inside the slider. */}
          <div className={cn("flex min-w-0 flex-col gap-2", trailing ? "grow basis-32" : "flex-1")}>
          <div className="relative min-w-0">
          <div
            ref={barRef}
            role="slider"
            tabIndex={source ? 0 : -1}
            aria-label={name ? text.seek(name) : text.seekUnnamed}
            aria-valuemin={0}
            aria-valuemax={Math.round(barDuration)}
            aria-valuenow={Math.round(barTime)}
            aria-valuetext={[text.time(formatTime(barTime), formatTime(barDuration)), stretchLabel, partLabel]
              .filter(Boolean)
              .join(", ")}
            aria-disabled={!source || undefined}
            className={cn(
              "relative min-w-0 cursor-pointer touch-none focus-visible:outline-2 focus-visible:outline-focus-ring",
              dense ? "h-8" : "h-12",
              // Room for some bars before what follows wraps below.
              "w-full",
            )}
            onKeyDown={onKeyDown}
            onPointerDown={(event) => {
              // Only the primary button seeks: a right-click's release can go to its menu instead.
              if (!source || !barDuration || event.button !== 0) return;
              seeking.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              seekToPointer(event);
            }}
            onPointerMove={(event) => {
              if (seeking.current) {
                if (event.buttons & 1) {
                  seekToPointer(event);
                  return;
                }
                // A release the bar never saw (a menu, another window took it) ends the drag
                // here, or merely hovering would seek.
                seeking.current = false;
              }
              // The stretch under the pointer, and on a time line over several files the time and the file,
              // as a native tooltip, which moves nothing on the page.
              const labelled = stretches?.some((stretch) => stretch.label) ?? false;
              if (!labelled && !parts) return;
              const at = pointerTime(event);
              const part = at === null || !parts ? undefined : (stretchAt(parts, at) ?? parts[parts.length - 1]);
              const title =
                at === null
                  ? ""
                  : [labelled && stretches ? stretchTitle(stretches, at) : "", part ? `${formatTime(at)} · ${part.label}` : ""]
                      .filter(Boolean)
                      .join("\n");
              if (event.currentTarget.title !== title) event.currentTarget.title = title;
            }}
            onPointerUp={(event) => {
              seeking.current = false;
              event.currentTarget.releasePointerCapture(event.pointerId);
            }}
            onPointerCancel={() => {
              seeking.current = false;
            }}
            onLostPointerCapture={() => {
              seeking.current = false;
            }}
          >
            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
            {/* An editable region (ki-chat's sample editor) shows where it plays: a 2px line in the text colour,
                as tall as the handles, under them. Decoration: the slider's value says the time. */}
            {editable && region ? (
              <span
                ref={playheadRef}
                aria-hidden="true"
                data-slot="waveform-playhead"
                className="pointer-events-none absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-on-surface"
                style={{ left: `${Math.min(100, Math.max(0, (barTime / barDuration) * 100))}%` }}
              />
            ) : null}
          </div>
          {editable && region ? (
            <>
              <RegionHandle
                label={text.regionStart}
                value={region.start}
                min={0}
                max={Math.max(0, region.end - MIN_REGION)}
                duration={barDuration}
                onChange={(start) => onRegionChange?.({ start, end: region.end })}
              />
              <RegionHandle
                label={text.regionEnd}
                value={region.end}
                min={Math.min(barDuration, region.start + MIN_REGION)}
                max={barDuration}
                duration={barDuration}
                onChange={(end) => onRegionChange?.({ start: region.start, end })}
              />
            </>
          ) : null}
          </div>
          {below}
          </div>
          {trailing ? <div className="ml-auto flex shrink-0 items-center">{trailing}</div> : null}
        </div>
        {source && !waveform && !external && !compact && (!local || decoded?.source === source) ? (
          <span>{text.waveformUnavailable}</span>
        ) : null}
        {/* The captions are the transcript the page shows next to it. */}
        <audio
          ref={audioRef}
          preload="metadata"
          hidden
          onEmptied={() => {
            // A new source pauses the element without a `pause` event: the state follows here,
            // and a range of the old one does not stop the new one.
            rangeEnd.current = null;
            setTime(0);
            if (playing) onPlayingChange?.(false);
            setPlaying(false);
          }}
          // The same source loaded again (`load()`, e.g. after an error) reports its length anew.
          onLoadStart={() => setMedia(null)}
          // Some recordings report `Infinity` first and their length in a later event.
          onDurationChange={(event) => {
            setMedia({ load: loading.current, duration: event.currentTarget.duration });
          }}
          onLoadedMetadata={(event) => {
            // Recordings may report Infinity; the decoded waveform's duration covers them, or the
            // time line's length of this file (`sourceLength`).
            setMedia({ load: loading.current, duration: event.currentTarget.duration });
          }}
          onTimeUpdate={(event) => {
            // Animation frames stop in a background tab while the audio goes on.
            stopAtRangeEnd(event.currentTarget);
            setTime(event.currentTarget.currentTime);
            // While playing the frames draw it; a seek on the paused element is drawn here.
            if (!playing) draw();
            onTimeUpdate?.(event.currentTarget.currentTime);
          }}
          onPlay={(event) => {
            playExclusively(event.currentTarget);
            setPlaying(true);
            onPlayingChange?.(true);
          }}
          onPause={() => {
            setPlaying(false);
            onPlayingChange?.(false);
            draw();
          }}
          onEnded={() => {
            rangeEnd.current = null;
            setPlaying(false);
            onPlayingChange?.(false);
          }}
        />
      </div>
    );
  },
);
WaveformPlayer.displayName = "WaveformPlayer";

export { WaveformPlayer };

interface RegionHandleProps {
  label: string;
  value: number;
  min: number;
  max: number;
  duration: number;
  onChange: (seconds: number) => void;
}

/**
 * One edge of an editable region: a bar 8px wide that stands 4px out above and below the waveform,
 * in the primary colour (ki-chat's handles). A slider of its own: dragged, or moved by the keys.
 */
function RegionHandle({ label, value, min, max, duration, onChange }: RegionHandleProps) {
  const clamp = (seconds: number): number => Math.min(Math.max(seconds, min), max);
  const fromPointer = (event: React.PointerEvent<HTMLSpanElement>): void => {
    const track = event.currentTarget.parentElement;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width === 0) return;
    const seconds = (Math.min(Math.max(0, event.clientX - rect.left), rect.width) / rect.width) * duration;
    onChange(clamp(Math.round(seconds * 10) / 10));
  };
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={formatTime(value)}
      data-slot="waveform-region-handle"
      className="absolute -top-1 -bottom-1 w-2 -translate-x-1/2 cursor-ew-resize touch-none rounded-full bg-primary shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      style={{ left: `${duration > 0 ? (value / duration) * 100 : 0}%` }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) fromPointer(event);
      }}
      onPointerUp={(event) => event.currentTarget.releasePointerCapture(event.pointerId)}
      onKeyDown={(event) => {
        const target = {
          ArrowLeft: value - 1,
          ArrowDown: value - 1,
          ArrowRight: value + 1,
          ArrowUp: value + 1,
          PageDown: value - 10,
          PageUp: value + 10,
          Home: min,
          End: max,
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        onChange(clamp(target));
      }}
    />
  );
}
