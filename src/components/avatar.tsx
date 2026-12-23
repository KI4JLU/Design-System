import * as React from "react";
import { cn } from "../lib/utils";

const avatarSizes = {
  /** 28px — the side-panel icon tile's size (SidebarUserMenu). */
  xs: "h-7 w-7 text-[11px]",
  sm: "h-8 w-8 text-xs",
  default: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
} as const;

const dotSizes = {
  xs: "h-2 w-2",
  sm: "h-2 w-2",
  default: "h-2.5 w-2.5",
  lg: "h-3 w-3",
} as const;

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** 1–2 characters, e.g. "SK". Longer strings are not truncated — keep them short. */
  initials: string;
  size?: keyof typeof avatarSizes;
  /**
   * `primary` (default): the primary container. `neutral` (0.147.0): a grey circle, for many
   * people in a dense view (the assignees on a board's cards), where blue on every card is noise.
   */
  tone?: "primary" | "neutral";
  /** Shows a success-colored presence dot (with an sr-only status text). */
  online?: boolean;
  /** Screen-reader text of the presence dot. Default "online". */
  onlineLabel?: string;
}

/**
 * A person as a circle with their initials. Formalizes the hand-rolled
 * `rounded-full bg-primary-container flex items-center justify-center`
 * circles (sidebar user, top app bar, conversation lists). The initials are
 * decorative on their own — give the avatar an accessible name via
 * `aria-label` when it is not accompanied by the user's name as text — the
 * avatar then renders as `role="img"` (a plain span may not carry a label).
 * Include the status in the label when using `online` (e.g. "Jane Doe,
 * online"); without a label, `online` renders an sr-only "online" instead.
 */
const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  (
    { className, initials, size = "default", tone = "primary", online = false, onlineLabel = "online", ...props },
    ref,
  ) => (
    <span
      ref={ref}
      role={props["aria-label"] || props["aria-labelledby"] ? "img" : undefined}
      className={cn("relative inline-flex shrink-0", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex items-center justify-center rounded-full font-semibold uppercase select-none",
          tone === "neutral" ? "bg-surface-container-highest text-on-surface" : "bg-primary-container text-on-primary-container",
          avatarSizes[size],
        )}
      >
        {initials}
      </span>
      {online && (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "absolute right-0 bottom-0 block rounded-full bg-success ring-2 ring-surface",
              dotSizes[size],
            )}
          />
          <span className="sr-only">{onlineLabel}</span>
        </>
      )}
    </span>
  ),
);
Avatar.displayName = "Avatar";

export { Avatar };
