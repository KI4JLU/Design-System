import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { SLOT_ATTRIBUTE, slotRange } from "./template-slots";

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Outline extends Box {
  name: string;
  /** Where the name goes, in the viewport like the box. */
  label: Box;
}

const LABEL_HEIGHT = 16;
/** A character of the label's 10px monospace face, and its padding on both sides. */
const labelWidth = (name: string) => name.length * 6.1 + 8;

const overlap = (a: Box, b: Box) =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

/**
 * The first free place for a name on the screen: above its outline, below it,
 * then inside its visible part, line by line. A slot that is scrolled away
 * keeps its name at its own edge, off the screen with it.
 */
function placeLabel(name: string, box: Box, taken: Box[]): Box {
  const width = labelWidth(name);
  const start = Math.max(0, Math.min(box.left, window.innerWidth - width));
  const end = Math.max(0, Math.min(box.left + box.width, window.innerWidth) - width);
  const above = box.top - LABEL_HEIGHT;
  const below = box.top + box.height;
  const inside = Math.max(0, box.top);
  const at = (left: number, top: number) => ({ left, top, width, height: LABEL_HEIGHT });
  if (below <= 0 || box.top >= window.innerHeight) return at(start, above);
  const places = [
    at(start, above),
    at(end, above),
    at(start, below),
    at(end, below),
    ...[0, 1, 2, 3].map((line) => at(start, inside + line * LABEL_HEIGHT)),
  ];
  const free = (place: Box) =>
    place.top >= 0 && place.top + LABEL_HEIGHT <= window.innerHeight && !taken.some((label) => overlap(label, place));
  return places.find(free) ?? at(start, inside);
}

/** The part of a box that its scroll containers let through; none when it is scrolled out of them. */
function visiblePart(box: DOMRect, parent: Element | null): Box | undefined {
  let { left, top, right, bottom } = box;
  for (let element = parent; element && element !== document.body; element = element.parentElement) {
    const { overflowX, overflowY, position } = getComputedStyle(element);
    const clip = element.getBoundingClientRect();
    if (overflowX !== "visible") {
      left = Math.max(left, clip.left);
      right = Math.min(right, clip.right);
    }
    if (overflowY !== "visible") {
      top = Math.max(top, clip.top);
      bottom = Math.min(bottom, clip.bottom);
    }
    // What is fixed to the screen is not clipped by what it stands in.
    if (position === "fixed") break;
  }
  return right > left && bottom > top ? { left, top, width: right - left, height: bottom - top } : undefined;
}

/** The box around what each slot holds, as far as it is to be seen. */
function outlines(): Outline[] {
  const labels: Box[] = [];
  return [...document.querySelectorAll(`[${SLOT_ATTRIBUTE}]`)].flatMap((element) => {
    const box = visiblePart(slotRange(element).getBoundingClientRect(), element.parentElement);
    if (!box) return [];
    const name = element.getAttribute(SLOT_ATTRIBUTE)!;
    const label = placeLabel(name, box, labels);
    labels.push(label);
    return [{ name, ...box, label }];
  });
}

// A docs page shows several stories in one document, each with its overlay.
// One of them draws for all.
let overlays: symbol[] = [];
const listeners = new Set<() => void>();
function change(next: symbol[]) {
  overlays = next;
  for (const listener of listeners) listener();
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/**
 * Draws a labelled outline around every marked slot, over the page and without
 * touching it. It measures once per frame: content moves for too many reasons
 * (a scroll, a drawer, a font) to listen for each, and the toggle is off unless
 * someone is looking.
 */
export function SlotOverlay() {
  const [id] = useState(() => Symbol("slot overlay"));
  useEffect(() => {
    change([...overlays, id]);
    return () => change(overlays.filter((other) => other !== id));
  }, [id]);
  const draws = useSyncExternalStore(subscribe, () => overlays[0] === id);
  return draws ? <Outlines /> : null;
}

function Outlines() {
  const [boxes, setBoxes] = useState<Outline[]>([]);
  useEffect(() => {
    let last = "";
    let frame = requestAnimationFrame(function measure() {
      const next = outlines();
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        setBoxes(next);
      }
      frame = requestAnimationFrame(measure);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return createPortal(
    <div aria-hidden="true" data-slot-overlay="">
      {boxes.map(({ name, label, ...box }, index) => (
        <div key={index} data-outline={name}>
          <div
            className="pointer-events-none fixed z-[1000] rounded-sm outline-2 outline-dashed outline-primary"
            style={box}
          />
          <span
            className="pointer-events-none fixed z-[1001] whitespace-nowrap rounded-sm bg-primary px-1 font-mono text-[10px] leading-4 text-on-primary"
            style={{ left: label.left, top: label.top }}
          >
            {name}
          </span>
        </div>
      ))}
    </div>,
    document.body,
  );
}
