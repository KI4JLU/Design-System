import * as React from "react";
import { cn } from "../lib/utils";

/**
 * A round dot in one speaker's colour: beside a speaker's name, in front of a voice's fields. Give it a
 * colour token (`var(--color-category-3)`, or `categoryColor(key)`): the dot is that colour fading towards the surface colour at the
 * bottom right (lighter in the light theme), so it reads as a drop and not as a flat disc.
 *
 * `raised` (default) lifts it off the surface: a ring in the surface's own colour and a soft shadow, as
 * the dot stands on a card. Without it the dot is flat, for a dense row.
 *
 * The dot is decorative: name the speaker in the text beside it. With an `aria-label` it is an image
 * with that name instead.
 */
const speakerDotSizes = {
  /** 28px. */
  sm: "size-7",
  /** 36px. */
  default: "size-9",
  /** 48px. */
  lg: "size-12",
} as const;

export interface SpeakerDotProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  /** Any CSS colour, usually a token: `var(--color-category-3)`. */
  color: string;
  size?: keyof typeof speakerDotSizes;
  /** A ring in the surface colour and a soft shadow lift the dot off the surface. Default `true`. */
  raised?: boolean;
}

/** How much of the colour is left at the bottom right of the dot, the rest being the surface colour (white in the light theme, so the dot fades to a lighter tone there; the dark theme dims its colours the same way). */
const FADE_TO = "70%";

const SpeakerDot = React.forwardRef<HTMLSpanElement, SpeakerDotProps>(
  ({ color, size = "default", raised = true, className, style, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="speaker-dot"
      role={props["aria-label"] || props["aria-labelledby"] ? "img" : undefined}
      aria-hidden={props["aria-label"] || props["aria-labelledby"] ? undefined : true}
      className={cn(
        "inline-block shrink-0 rounded-full",
        speakerDotSizes[size],
        raised && "shadow-card-hover ring-2 ring-surface-container-lowest",
        className,
      )}
      style={{
        backgroundColor: color,
        backgroundImage: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} ${FADE_TO}, var(--color-surface-container-lowest)))`,
        ...style,
      }}
      {...props}
    />
  ),
);
SpeakerDot.displayName = "SpeakerDot";

export { SpeakerDot };
