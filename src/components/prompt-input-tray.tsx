import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "../lib/utils";

/*
 * PromptInputTray — the surface that slides out from behind the composer: the
 * skill menu (`PromptInputMenuContent`) and the question drawer
 * (`PromptInputDrawer`) are both built on it, so they look and scroll the same.
 * Change the tray here, never in one of them.
 *
 * Inset from the composer's sides as an answer in the chat column (1.25rem /
 * 1rem, a step less on a phone), so it lines up with the cards above; its last
 * 1.5rem run under the composer's frame, which casts the seam's shadow over it
 * (`data-prompt-input-tray`, read by `promptInputFrameVariants`).
 */

export interface PromptInputTrayProps extends React.ComponentProps<"div"> {
  /**
   * Positioned over what is above the composer (the menu), instead of taking
   * its room in the flow (the drawer).
   */
  floating?: boolean;
  /** Render the child (a Radix root) as the tray. */
  asChild?: boolean;
}

function PromptInputTray({ floating = false, asChild = false, className, ...props }: PromptInputTrayProps) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-prompt-input-tray=""
      className={cn(
        floating
          ? "absolute start-5 end-4 bottom-[calc(100%-1.5rem)] max-md:start-4 max-md:end-3"
          : "relative ms-5 me-4 -mb-6 max-md:ms-4 max-md:me-3",
        "z-0 overflow-hidden rounded-t-[var(--ui-radius-box)] border border-b-0 border-surface-edge bg-surface-container-lowest pb-6 text-sm leading-5 text-on-surface",
        "shadow-[0_-2px_8px_rgb(0_0_0/0.04),0_12px_40px_rgb(0_0_0/0.16)]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The tray's scrolling body: scrolls past `min(20rem, 40dvh)` and fades its
 * last lines while more is below.
 */
const PromptInputTrayScroll = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  function PromptInputTrayScroll({ className, children, ...props }, forwarded) {
    // State, not a ref: a folded drawer unmounts the box and unfolding mounts a new one.
    const [el, setEl] = React.useState<HTMLDivElement | null>(null);
    const [more, setMore] = React.useState(false);
    // A cleanup-returning callback ref (React 19): React runs the cleanup on
    // unmount instead of calling with null, so the forwarded ref's own cleanup
    // must run from here.
    const ref = React.useCallback((node: HTMLDivElement | null) => {
      setEl(node);
      let release: (() => void) | undefined;
      if (typeof forwarded === "function") {
        const cleanup = forwarded(node);
        release = typeof cleanup === "function" ? cleanup : () => forwarded(null);
      } else if (forwarded) {
        forwarded.current = node;
        release = () => { forwarded.current = null; };
      }
      return () => {
        setEl(null);
        release?.();
      };
    }, [forwarded]);
    React.useLayoutEffect(() => {
      if (!el) return;
      const measure = () => setMore(el.scrollHeight > el.clientHeight + 1 && el.scrollTop + el.clientHeight < el.scrollHeight - 1);
      measure();
      el.addEventListener("scroll", measure, { passive: true });
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
      observer?.observe(el);
      if (el.firstElementChild) observer?.observe(el.firstElementChild);
      return () => {
        el.removeEventListener("scroll", measure);
        observer?.disconnect();
      };
    }, [el]);
    return (
      <div
        ref={ref}
        data-slot="prompt-input-tray-scroll"
        data-scrollable={more || undefined}
        className={cn(
          // Scroll padding as deep as the fade: a row brought into view by the
          // keys or the focus stays clear of it.
          "max-h-[min(20rem,40dvh)] overflow-y-auto overscroll-contain scroll-pt-1.5 scroll-pb-11 p-1.5 [scrollbar-color:var(--color-outline-variant)_transparent] [scrollbar-width:thin]",
          "data-[scrollable]:[mask-image:linear-gradient(to_bottom,#000_calc(100%-2.75rem),transparent)]",
          className,
        )}
        {...props}
      >
        <div>{children}</div>
      </div>
    );
  },
);

export { PromptInputTray, PromptInputTrayScroll };
