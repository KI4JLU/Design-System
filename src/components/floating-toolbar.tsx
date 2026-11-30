import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../lib/utils";
import { Popover, PopoverAnchor } from "./popover";
import { Separator } from "./separator";

/** Anything the toolbar can hang on: it only needs a rectangle. A DOM `Element` is one. */
export interface FloatingToolbarAnchor {
  getBoundingClientRect(): DOMRect;
}

export interface FloatingToolbarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * What the toolbar hangs on: an element, or a virtual one (a text range, a clicked word, a
   * point). Positioning, flipping at the edge of the viewport and following the anchor on scroll
   * are the toolbar's job, so the app measures nothing.
   */
  anchor: FloatingToolbarAnchor | null;
  /** The toolbar's accessible name. */
  label: string;
  /** Where it opens first; it flips to the other side when there is no room. Default `top`. */
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** Where it is rendered. Default: the end of `document.body`. */
  container?: HTMLElement | null;
  /**
   * Whether focus moves into the toolbar when it opens. Default `false`: a toolbar over text must
   * not take the caret away from it. Pass `true` when it is opened from the keyboard, so the
   * arrow keys work at once; closing returns focus to where it was.
   */
  autoFocus?: boolean;
  className?: string;
  children: React.ReactNode;
}

const NO_ANCHOR: FloatingToolbarAnchor = { getBoundingClientRect: () => new DOMRect() };

/** Where an anchor is right now, as a comparable string. */
function placeOf(anchor: FloatingToolbarAnchor): string {
  const { top, left, width, height } = anchor.getBoundingClientRect();
  return `${top}|${left}|${width}|${height}`;
}

/** The focusable actions of a toolbar, in DOM order. */
function actionsOf(toolbar: HTMLElement): HTMLElement[] {
  return Array.from(
    toolbar.querySelectorAll<HTMLElement>("button:not(:disabled), [role='button']:not([aria-disabled='true']), a[href]"),
  );
}

/**
 * A small toolbar floating over something on the page (a clicked sentence, a selected word),
 * built on the Radix Popover: anchoring with a virtual element, collision handling, Escape and an
 * outside click closing it, all from the component. A `role="toolbar"` with the APG keyboard model:
 * ← → (and Home, End) move between its actions, Tab leaves it.
 *
 * It is controlled (`open`, `onOpenChange`). For a list of actions behind a button use
 * `DropdownMenu`; for a panel with content use `Popover`.
 */
const FloatingToolbar = React.forwardRef<HTMLDivElement, FloatingToolbarProps>(
  (
    { open, onOpenChange, anchor, label, side = "top", align = "start", container, autoFocus = false, className, children },
    ref,
  ) => {
    // Radix reads the anchor from a ref after each render; this effect runs first, so it always
    // sees the latest one. Closed without an anchor, the empty one is never measured.
    const anchorRef = React.useRef<FloatingToolbarAnchor>(NO_ANCHOR);
    React.useLayoutEffect(() => {
      anchorRef.current = anchor ?? NO_ANCHOR;
    });
    // The Popover decides a press outside only after the click (so handlers can claim it first).
    // A click that moved the toolbar to another anchor must not close it afterwards, so the place
    // of the anchor at the press is what the click is compared with. By place, not by object: an
    // app may build a new anchor object on every render, and the element it measures may be
    // replaced while the text is redrawn.
    const placeAtPress = React.useRef<string | null>(null);
    const onOpenChangeRef = React.useRef(onOpenChange);
    React.useLayoutEffect(() => {
      onOpenChangeRef.current = onOpenChange;
    });
    React.useEffect(() => {
      if (!open) return;
      const remember = () => {
        placeAtPress.current = placeOf(anchorRef.current);
      };
      document.addEventListener("pointerdown", remember, true);
      return () => document.removeEventListener("pointerdown", remember, true);
    }, [open]);

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const actions = actionsOf(event.currentTarget);
      if (actions.length === 0) return;
      const current = actions.indexOf(document.activeElement as HTMLElement);
      const last = actions.length - 1;
      const next =
        event.key === "ArrowRight"
          ? current < last
            ? current + 1
            : 0
          : event.key === "ArrowLeft"
            ? current > 0
              ? current - 1
              : last
            : event.key === "Home"
              ? 0
              : last;
      event.preventDefault();
      actions[next]?.focus();
    };

    return (
      <Popover open={open && anchor !== null} onOpenChange={onOpenChange}>
        <PopoverAnchor virtualRef={anchorRef} />
        <PopoverPrimitive.Portal container={container ?? undefined}>
          <PopoverPrimitive.Content
            ref={ref}
            data-slot="floating-toolbar"
            role="toolbar"
            aria-label={label}
            aria-orientation="horizontal"
            side={side}
            align={align}
            sideOffset={6}
            collisionPadding={8}
            onOpenAutoFocus={(event) => {
              if (!autoFocus) event.preventDefault();
            }}
            // Focus was never moved in, so there is nothing to give back: handing it back would
            // count as a focus outside the next toolbar that opens in the same click and close it.
            onCloseAutoFocus={(event) => {
              if (!autoFocus) event.preventDefault();
            }}
            onInteractOutside={(event) => {
              const target = event.target as Node | null;
              // On the anchor itself: it is what the toolbar hangs on, not "elsewhere".
              if (anchor instanceof Node && target !== null && anchor.contains(target)) {
                event.preventDefault();
                return;
              }
              if (event.detail.originalEvent.type !== "pointerdown") return;
              // A press elsewhere is settled after the click. The click may just have moved the
              // toolbar to another anchor (another sentence), so the decision waits until the app
              // has rendered that, and closing is skipped when the anchor moved.
              event.preventDefault();
              window.setTimeout(() => {
                if (placeOf(anchorRef.current) === placeAtPress.current) onOpenChangeRef.current(false);
              }, 0);
            }}
            onKeyDown={onKeyDown}
            className={cn(
              "z-50 flex w-auto items-center gap-0.5 rounded-xl border border-outline-variant bg-surface-container-lowest p-1 text-on-surface shadow-overlay",
              "focus:outline-none",
              className,
            )}
          >
            {children}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </Popover>
    );
  },
);
FloatingToolbar.displayName = "FloatingToolbar";

/** A vertical hairline between groups of actions. */
function FloatingToolbarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return <Separator orientation="vertical" className={cn("mx-0.5 h-5", className)} {...props} />;
}

export { FloatingToolbar, FloatingToolbarSeparator };
