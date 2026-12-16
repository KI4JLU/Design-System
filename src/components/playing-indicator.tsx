import * as React from "react";
import { cn } from "../lib/utils";

export interface PlayingIndicatorProps extends Omit<React.SVGProps<SVGSVGElement>, "children"> {
  /** Draws the arcs in turn; off, the speaker stands still with both arcs. Default `true`. */
  animated?: boolean;
}

/**
 * Marks what is sounding now: a speaker icon whose two sound arcs come in turn — none, the small one, both — in
 * steps, 0.9 s a round, as ki-chat marks the sample being played. Put it before the label of what
 * plays (a sample chip, a transcript block) while it plays; it takes the text colour. Lucide's
 * `Volume2` drawing, so it sits with the other icons (16px by default, `size-*` to change).
 *
 * Decorative (`aria-hidden`): the control it stands in says that it plays (`aria-pressed`, a
 * „Pause" label). Without motion (`prefers-reduced-motion`) it stands still with both arcs.
 */
const PlayingIndicator = React.forwardRef<SVGSVGElement, PlayingIndicatorProps>(
  ({ className, animated = true, ...props }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-slot="playing-indicator"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <path data-arc="1" className={cn(animated && "motion-safe:animate-playing-arc-1")} d="M16 9a5 5 0 0 1 0 6" />
      <path data-arc="2" className={cn(animated && "motion-safe:animate-playing-arc-2")} d="M19.364 18.364a9 9 0 0 0 0-12.728" />
    </svg>
  ),
);
PlayingIndicator.displayName = "PlayingIndicator";

export { PlayingIndicator };
