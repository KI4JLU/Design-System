import * as React from "react";
import {
  DEFAULT_MAX_DECODE_BYTES,
  PEAK_RESOLUTION,
  blobWaveform,
  decodesLocally,
  joinPeaks,
  urlWaveform,
  type DecodedWaveform,
} from "../lib/waveform";
import {
  WaveformPlayer,
  type WaveformPlayerHandle,
  type WaveformPlayerProps,
  type WaveformTimelinePart,
} from "./waveform-player";

/** One file of a `WaveformPlaylist`. */
export interface WaveformPlaylistFile {
  /** A local file or recording, or an audio URL. */
  source: Blob | string;
  /** The file's name: the hover text and the slider's spoken value name the file at the time. */
  name: string;
  /**
   * Seconds. Needed before the file is loaded: it sets the file's share of the time line and where
   * the next one starts (a server reports it with the file).
   */
  duration: number;
  /** Bytes, checked against the decode limit; a blob's own size by default. */
  size?: number;
  /** Peaks computed elsewhere; when given nothing is decoded for this file. */
  waveform?: DecodedWaveform | null;
}

export interface WaveformPlaylistProps
  extends Omit<
    WaveformPlayerProps,
    "source" | "size" | "knownDuration" | "waveform" | "timeline" | "region" | "onRegionChange" | "onDuration"
  > {
  /** The files, in the order they play; their times add up to one time line. */
  files: readonly WaveformPlaylistFile[];
  /** Names the whole (the seek bar's label, and the line above the waveform), e.g. a transcript's title. */
  name?: string;
}

/** The largest number of peaks the joined waveform is drawn from. */
const MAX_PEAKS = 1000;

/** A seek or play waiting for its file to report its length: in that file's seconds. */
interface Pending {
  /** Which request this is: only the latest one may settle a failed play. */
  id?: number;
  file: number;
  /** The source the request was made for: a replaced file drops it. */
  source?: Blob | string;
  at: number;
  play: boolean;
  /** Settles the promise of the request once it is applied, dropped or replaced. */
  done?: () => void;
}

/** The decode inputs of a file: an equal list keeps its in-flight work. */
function sameFiles(a: readonly WaveformPlaylistFile[], b: readonly WaveformPlaylistFile[]): boolean {
  return (
    a.length === b.length &&
    a.every((one, index) => {
      const other = b[index]!;
      return (
        one.source === other.source &&
        one.name === other.name &&
        one.duration === other.duration &&
        one.size === other.size &&
        one.waveform === other.waveform
      );
    })
  );
}

/** What decoding a file gave: its peaks, or none — then whether it was skipped under a limit. */
interface Decoded {
  peaks: readonly number[] | null;
  /** What the file was skipped under: a larger limit, or a corrected size or length, tries it again. */
  skipped?: { limit: number; size: number | undefined; duration: number };
}

/**
 * Several audio files as one: one waveform and one time line over all of them, in their order (ki-chat's
 * transcript of several recordings). Each file takes the share of the bar its length has, a thin line
 * marks where one ends and the next begins, and the time counts from the start of the first. Play runs
 * through: at the end of a file the next one plays. A seek by pointer or keys, and the handle's `seek` and
 * `playRange` (in the time line's seconds, a range also across files), load the file the time falls in.
 * `stretches` are in the time line's seconds too (one per speaker's turn, across the files).
 *
 * Built on `WaveformPlayer`'s `timeline`: one audio element plays the file at the time; each file is
 * decoded for its peaks as the player decodes one, one after the other (`maxDecodeBytes` each). A file
 * not decoded draws the placeholder bars in its share.
 */
const WaveformPlaylist = React.forwardRef<WaveformPlayerHandle, WaveformPlaylistProps>(
  ({ files: given, maxDecodeBytes = DEFAULT_MAX_DECODE_BYTES, onTimeUpdate, onPlayingChange, ...rest }, ref) => {
    const player = React.useRef<WaveformPlayerHandle>(null);
    // A list mapped anew on every render with the same files is the same list: decoding goes on.
    const [files, setFiles] = React.useState(given);
    if (files !== given && !sameFiles(files, given)) setFiles(given);

    // Where each file starts on the time line, and the time line's length.
    const parts = React.useMemo<WaveformTimelinePart[]>(() => {
      let start = 0;
      return files.map((file) => {
        const length = Math.max(0, file.duration);
        const part = { start, end: start + length, label: file.name };
        start += length;
        return part;
      });
    }, [files]);
    const total = parts.length > 0 ? parts[parts.length - 1]!.end : 0;

    // The file at hand, by place and by source: a file added or removed before it keeps it the same file.
    const [held, setHeld] = React.useState<{ index: number; source: Blob | string | null }>(() => ({
      index: 0,
      source: given[0]?.source ?? null,
    }));
    const index = held.index;
    const moved = files[index]?.source === held.source ? -1 : files.findIndex((one) => one.source === held.source);
    const current = moved >= 0 ? moved : Math.min(index, Math.max(0, files.length - 1));
    // The position is kept in the file at hand: a file added or removed before it moves its start, not
    // the place in it. A file's time is held within its share, so the playhead never passes its mark.
    const [local, setLocal] = React.useState(0);
    const currentPart = parts[current];
    const time = currentPart
      ? currentPart.start + Math.min(Math.max(0, local), currentPart.end - currentPart.start)
      : 0;
    const [playing, setPlaying] = React.useState(false);
    /** The latest values, for listeners and the handle. */
    const live = React.useRef({ current, time, playing, parts, files });
    const setIndex = (file: number): void =>
      setHeld({ index: file, source: live.current.files[file]?.source ?? null });
    React.useLayoutEffect(() => {
      live.current = { current, time, playing, parts, files };
    });
    /** The source the element was last given (committed), and the one that reported its length. */
    const shownSource = React.useRef<Blob | string | null>(null);
    const loaded = React.useRef<Blob | string | null>(null);
    /** The source whose load failed: no length will come for it. */
    const failed = React.useRef<Blob | string | null>(null);
    React.useLayoutEffect(() => {
      const source = files[current]?.source ?? null;
      if (shownSource.current === source) return;
      shownSource.current = source;
      // The element starts another load: what the earlier one reported no longer counts.
      if (loaded.current !== source) loaded.current = null;
      if (failed.current !== source) failed.current = null;
    });
    /** A file whose source the element holds with its length: a seek in it lands at once. */
    const isReady = (file: number): boolean =>
      loaded.current !== null && loaded.current === live.current.files[file]?.source;
    /** Counts the requests: an earlier one's play, cut off by a later one, is no failure. */
    const request = React.useRef(0);
    /** What to do once the file at hand reports its length. */
    const pending = React.useRef<Pending | null>(null);
    /** Replaces (or drops) the waiting request; the one it replaces is settled. */
    const setPending = (next: Pending | null): void => {
      const before = pending.current;
      pending.current = next;
      if (before && before !== next) before.done?.();
    };
    /** Where a range ends, in the time line's seconds; `Infinity` while play runs to the end. */
    const rangeEnd = React.useRef(Infinity);
    /** `pause()` was asked for and the element has not started again since. */
    const halted = React.useRef(false);
    /** A switch to another file pauses the element on the way: the page is not told it stopped. */
    const switching = React.useRef(false);

    const report = React.useCallback(
      (next: boolean) => {
        setPlaying(next);
        onPlayingChange?.(next);
      },
      [onPlayingChange],
    );

    /** A handoff that did not start playing (the file failed, or play was refused): it stopped. */
    const settleFailedSwitch = React.useCallback(() => {
      // A request waiting for the file that failed is settled, handoff or not: no length will come.
      const before = pending.current;
      pending.current = null;
      before?.done?.();
      failed.current = shownSource.current;
      if (!switching.current) return;
      switching.current = false;
      report(false);
    }, [report]);

    /** Seeks the element of `file`, which reported its length, and plays to the range's end if asked. */
    const apply = React.useCallback(
      async ({ id, file, at, play }: Pending): Promise<void> => {
        const part = live.current.parts[file];
        if (!part) return;
        if (!play) {
          player.current?.seek(at);
          return;
        }
        // The range ends in this file: the element stops there; else this file plays to its end and the
        // next one follows (`ended`).
        const end = rangeEnd.current <= part.end ? rangeEnd.current - part.start : Infinity;
        await player.current?.playRange(at, end);
        // A later request may have changed the source and so cut this play off: that is not a failure.
        if (id === request.current && player.current?.audio()?.paused) settleFailedSwitch();
      },
      [settleFailedSwitch],
    );

    /** The file a time falls in, and the time in it. */
    const locate = (seconds: number): { file: number; at: number } => {
      const all = live.current.parts;
      const clamped = Math.min(Math.max(0, seconds), all.length > 0 ? all[all.length - 1]!.end : 0);
      let file = all.findIndex((part) => clamped >= part.start && clamped < part.end);
      if (file < 0) file = Math.max(0, all.length - 1);
      return { file, at: clamped - (all[file]?.start ?? 0) };
    };

    /** Goes to a time of the time line: at once where its file reported its length, else once it has. */
    const goTo = (seconds: number, play: boolean): Promise<void> => {
      // No file to go to: nothing waits.
      if (live.current.files.length === 0) return Promise.resolve();
      const { file, at } = locate(seconds);
      const { current: from, files: all } = live.current;
      // A `pause()` just before counts at once (the state hears of it only with the element's event); a
      // handoff or a request waiting to play counts as playing.
      const wasPlaying =
        switching.current || pending.current?.play === true || (live.current.playing && !halted.current);
      const offset = live.current.parts[file]?.start ?? 0;
      setLocal(at);
      onTimeUpdate?.(offset + at);
      // A seek while playing keeps playing.
      const next: Pending = { id: ++request.current, file, at, play: play || wasPlaying };
      if (file !== from) {
        // An entry whose source the element already holds plays on from it: it tells no new `play`, and
        // no new length comes, so there is nothing to wait for.
        switching.current = next.play && !isReady(file);
        live.current.current = file;
        setIndex(file);
      }
      if (isReady(file)) {
        setPending(null);
        return apply(next);
      }
      // The file at hand already failed to load: no length will come, the request settles unplayed.
      if (failed.current !== null && failed.current === all[file]?.source && failed.current === shownSource.current) {
        setPending(null);
        switching.current = false;
        return Promise.resolve();
      }
      // The latest request wins over one still waiting; its promise settles once this one is applied.
      return new Promise<void>((resolve) => setPending({ ...next, source: all[file]?.source, done: resolve }));
    };

    // The element reported the length of the file at hand: the waiting seek, and play, land on it.
    const onDuration = (): void => {
      const at = live.current.current;
      const source = shownSource.current;
      loaded.current = source;
      failed.current = null;
      const next = pending.current;
      if (!next || next.file !== at) return;
      pending.current = null;
      // Another recording took the file's place: the request was not for it, it is settled unplayed.
      if (next.source !== undefined && next.source !== source) {
        next.done?.();
        return;
      }
      void apply(next).finally(() => next.done?.());
    };

    // At the end of a file the next one plays, unless the range ended with it.
    const goToRef = React.useRef(goTo);
    React.useLayoutEffect(() => {
      goToRef.current = goTo;
    });
    React.useEffect(() => {
      const audio = player.current?.audio();
      if (!audio) return;
      const onEnded = (): void => {
        const { current: at, parts: all } = live.current;
        const part = all[at];
        if (!part || at >= all.length - 1 || rangeEnd.current <= part.end) {
          const wasRange = rangeEnd.current !== Infinity;
          rangeEnd.current = Infinity;
          // The whole played to its end: like one recording, the next play starts at the first file.
          if (!wasRange && at >= all.length - 1 && all.length > 1) {
            live.current.playing = false;
            void goToRef.current(0, false);
          }
          return;
        }
        switching.current = true;
        void goToRef.current(all[at + 1]!.start, true);
      };
      const onError = (): void => settleFailedSwitch();
      audio.addEventListener("ended", onEnded);
      audio.addEventListener("error", onError);
      return () => {
        audio.removeEventListener("ended", onEnded);
        audio.removeEventListener("error", onError);
      };
    }, [settleFailedSwitch]);

    // A list that lost the file at hand: what waited for a file no longer there is dropped. A file that only
    // moved (one added or removed before it) keeps its request, at its new place.
    React.useEffect(() => {
      const waiting = pending.current;
      if (waiting !== null && waiting.source !== undefined && files[waiting.file]?.source !== waiting.source) {
        const at = files.findIndex((one) => one.source === waiting.source);
        if (at >= 0) waiting.file = at;
      }
      const gone =
        waiting !== null &&
        (waiting.file >= files.length ||
          (waiting.source !== undefined && files[waiting.file]?.source !== waiting.source));
      if (gone) {
        setPending(null);
        // The handoff it belonged to is over: the page hears that play stopped.
        if (switching.current) {
          switching.current = false;
          report(false);
        }
      }
      // The file at hand is held by its source too, also when the list was empty at first.
      const source = files[current]?.source ?? null;
      if (current !== index || held.source !== source) setHeld({ index: current, source });
    }, [files, index, current, held.source, report]);

    // A request still waiting when the playlist goes is settled: no one plays it any more.
    React.useEffect(
      () => () => {
        const waiting = pending.current;
        pending.current = null;
        waiting?.done?.();
      },
      [],
    );

    // Each file's peaks, decoded one after the other as the player decodes one.
    const [decoded, setDecoded] = React.useState<ReadonlyMap<Blob | string, Decoded>>(
      () => new Map(),
    );
    const decodedRef = React.useRef(decoded);
    React.useLayoutEffect(() => {
      decodedRef.current = decoded;
    });
    React.useEffect(() => {
      const controller = new AbortController();
      void (async () => {
        // Files no longer in the list let go of their cached peaks (and a blob key its bytes).
        const current = new Set(files.map((file) => file.source));
        if ([...decodedRef.current.keys()].some((source) => !current.has(source))) {
          setDecoded((before) => new Map([...before].filter(([source]) => current.has(source))));
        }
        for (const file of files) {
          if (controller.signal.aborted) return;
          const cached = decodedRef.current.get(file.source);
          // A file skipped is tried again once a larger limit or its corrected size or length may let it in.
          const retry =
            cached?.skipped !== undefined &&
            (maxDecodeBytes > cached.skipped.limit ||
              file.size !== cached.skipped.size ||
              file.duration !== cached.skipped.duration);
          if (file.waveform || (cached && !retry)) {
            continue;
          }
          const blob = file.source instanceof Blob ? file.source : null;
          const local = decodesLocally(
            { size: file.size ?? blob?.size ?? 0, type: blob?.type, name: file.name },
            file.duration,
            maxDecodeBytes,
          );
          const waveform = !local
            ? null
            : blob
              ? await blobWaveform(blob, file.duration, maxDecodeBytes)
              : await urlWaveform(file.source as string, controller.signal, maxDecodeBytes, file.duration);
          if (controller.signal.aborted) return;
          // No peaks, whether the size was known up front or the fetch hit the limit: a larger limit tries again.
          const result: Decoded = waveform
            ? { peaks: waveform.peaks }
            : { peaks: null, skipped: { limit: maxDecodeBytes, size: file.size, duration: file.duration } };
          setDecoded((before) => new Map(before).set(file.source, result));
        }
      })();
      return () => controller.abort();
    }, [files, maxDecodeBytes]);

    const peaks = React.useMemo(() => {
      const each = files.map((file) => ({
        peaks: file.waveform?.peaks ?? decoded.get(file.source)?.peaks ?? null,
        duration: file.duration,
      }));
      if (each.every((one) => one.peaks === null)) return null;
      return joinPeaks(each, Math.min(MAX_PEAKS, PEAK_RESOLUTION * Math.max(1, files.length)));
    }, [files, decoded]);

    React.useImperativeHandle(ref, () => ({
      play: () => {
        rangeEnd.current = Infinity;
        halted.current = false;
        // A seek still waiting for its file (`seek(); play()` in one handler): the element still holds the
        // file before, so play is that request's, once its file reported its length.
        const waiting = pending.current;
        if (waiting) {
          waiting.play = true;
          waiting.id = ++request.current;
          if (waiting.file !== live.current.current || !isReady(waiting.file)) switching.current = true;
          return new Promise<void>((resolve) => {
            const before = waiting.done;
            waiting.done = () => {
              before?.();
              resolve();
            };
          });
        }
        return player.current?.play() ?? Promise.resolve();
      },
      pause: () => {
        halted.current = true;
        setPending(null);
        // Between two files the element is already paused and tells nothing: the stop is reported here.
        const handingOff = switching.current;
        switching.current = false;
        player.current?.pause();
        if (handingOff) report(false);
      },
      seek: (seconds) => void goToRef.current(seconds, false),
      playRange: (start, end) => {
        rangeEnd.current = end;
        halted.current = false;
        return goToRef.current(start, true);
      },
      currentTime: () => live.current.time,
      audio: () => player.current?.audio() ?? null,
    }));

    const file = files[current];
    // The size of the whole, shown beside its name: every file's, given or its blob's.
    const size = files.reduce<number | undefined>((sum, one) => {
      const bytes = one.size ?? (one.source instanceof Blob ? one.source.size : undefined);
      return sum === undefined || bytes === undefined ? undefined : sum + bytes;
    }, 0);
    return (
      <WaveformPlayer
        {...rest}
        ref={player}
        source={file?.source ?? null}
        size={files.length > 0 ? size : undefined}
        knownDuration={file?.duration}
        maxDecodeBytes={maxDecodeBytes}
        timeline={{
          peaks,
          duration: total,
          time,
          onSeek: (seconds) => {
            // The bar's own play button plays to the end, not to a range asked for earlier.
            rangeEnd.current = Infinity;
            void goTo(seconds, false);
          },
          sourceDuration: file?.duration,
          parts,
        }}
        onDuration={onDuration}
        onTimeUpdate={(seconds) => {
          // The element counts in its own file; the page in the time line's seconds. The file is read
          // live: a seek on a switch to another entry of the same source reports before the next render.
          // A request still waiting for the file at hand: the element reports its reset to the new source's
          // start, not where the page asked to go. The time stays where the request put it.
          if (pending.current !== null && pending.current.file === live.current.current) return;
          const part = live.current.parts[live.current.current];
          // Held within the file's share: a duration given a little short does not pass the next mark.
          // Just short of the mark, where the next file begins (a part's start counts as that file); the
          // last file has no next one and may reach the end.
          const last = live.current.current >= live.current.parts.length - 1;
          const limit = part ? Math.max(0, part.end - part.start - (last ? 0 : 0.001)) : Infinity;
          const within = Math.min(Math.max(0, seconds), limit);
          setLocal(within);
          onTimeUpdate?.((part?.start ?? 0) + within);
        }}
        onPlayingChange={(next) => {
          if (next) {
            halted.current = false;
            switching.current = false;
            report(true);
            return;
          }
          // Passing to the next file (its `ended` may be told before this player's listener hears it).
          const passing =
            player.current?.audio()?.ended === true &&
            current < files.length - 1 &&
            rangeEnd.current > (parts[current]?.end ?? Infinity);
          if (switching.current || passing) return;
          // Stopped: a range asked for is done, the play button then plays on to the end. At a file's end
          // the `ended` listener still reads the range, and clears it.
          if (!player.current?.audio()?.ended) rangeEnd.current = Infinity;
          report(false);
        }}
      />
    );
  },
);
WaveformPlaylist.displayName = "WaveformPlaylist";

export { WaveformPlaylist };
