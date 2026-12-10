import * as React from "react";
import { cn } from "../lib/utils";

/**
 * A count over the corner of an icon — the unread number on a bell, a mail
 * icon, a tab. Wrap the icon: `<CountBadge count={3}><Bell /></CountBadge>`.
 *
 * `count` ≤ 0 shows nothing, unless `dot` is set: then a small dot stands in
 * for "something new, but nothing to count" (an announcement). Above `max`
 * (default 99) the badge reads "99+". The badge is decorative
 * (`aria-hidden`): name the control around it with the count instead
 * ("Benachrichtigungen, 3 ungelesen"), a bare number means nothing to a
 * screen reader.
 *
 * The badge sits on the icon's top-right corner, outside the icon, and wears
 * a ring in `--count-badge-ring` (default the surface colour) so it reads
 * against the icon's stroke. Error red by default (`tone="error"`); `primary`
 * for a quieter count.
 *
 * Without `children` the badge stands on its own, in the line: the unread
 * dot at the end of a list row (`<CountBadge count={0} dot />`). Still
 * decorative — say "ungelesen" in the row's text.
 */
export interface CountBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The number to show; 0 or less shows nothing (or the dot, see `dot`). */
  count: number;
  /** Above this the badge reads "{max}+". Default 99. */
  max?: number;
  /** With nothing to count, show a dot instead of nothing. */
  dot?: boolean;
  /** Badge colour. Default `error`. */
  tone?: "error" | "primary";
  /** The icon the badge sits on. Without it the badge stands in the line. */
  children?: React.ReactNode;
}

const toneClass = {
  error: "bg-error text-on-error",
  primary: "bg-primary text-on-primary",
} as const;

const CountBadge = React.forwardRef<HTMLSpanElement, CountBadgeProps>(
  ({ count, max = 99, dot = false, tone = "error", className, children, ...props }, ref) => {
    const shown = count > 0 ? (count > max ? `${max}+` : String(count)) : null;
    // No icon to sit on: the badge stands in the line, without the ring.
    const alone = children === undefined || children === null || typeof children === "boolean";
    return (
      <span
        ref={ref}
        data-slot="count-badge"
        className={cn("relative inline-flex shrink-0", alone && "items-center", className)}
        {...props}
      >
        {children}
        {shown !== null ? (
          <span
            aria-hidden="true"
            data-slot="count-badge-count"
            className={cn(
              "pointer-events-none box-border h-[17px] min-w-[17px] rounded-full px-1 text-center text-[10.5px] leading-[17px] font-bold tabular-nums",
              !alone && "absolute -top-1.5 -right-2 ring-2 ring-[var(--count-badge-ring,var(--color-surface))]",
              toneClass[tone],
            )}
          >
            {shown}
          </span>
        ) : dot ? (
          <span
            aria-hidden="true"
            data-slot="count-badge-dot"
            className={cn(
              "pointer-events-none size-2 rounded-full",
              !alone && "absolute -top-px right-0 ring-2 ring-[var(--count-badge-ring,var(--color-surface))]",
              toneClass[tone],
            )}
          />
        ) : null}
      </span>
    );
  },
);
CountBadge.displayName = "CountBadge";

export { CountBadge };
