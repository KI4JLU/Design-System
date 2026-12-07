import * as React from "react";
import { cn } from "../lib/utils";
import { Spinner } from "./spinner";

/**
 * The state of a row or an entry as a coloured dot — green done, amber
 * waiting, red failed — or, while it is being worked on (`busy`), a spinner in
 * the same place.
 *
 * The dot and the spinner share one fixed slot (`size-4`), so a row that
 * flips between them does not move: the text beside the indicator stays where
 * it is. Put the indicator and its text in a flex row (`flex items-center
 * gap-1`), not an inline one: an inline row sits on the cell's text baseline,
 * which differs between a dot and a spinner and shifts the text.
 *
 * The dot is decorative (`aria-hidden`) — say the state in the text beside it,
 * which is why the indicator takes no children. The spinner is the DS
 * `Spinner` (role="status", `busyLabel`). On a list where every row can turn
 * busy at once, name the state once for the whole list rather than relying on
 * each row's spinner to announce it.
 */
export interface StatusIndicatorProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Dot colour. Default `success`. */
  tone?: "success" | "warning" | "error" | "neutral";
  /** Replace the dot by a spinner: the entry is being worked on. */
  busy?: boolean;
  /** Screen-reader label of the spinner while `busy`. Default: "Wird geladen …" */
  busyLabel?: string;
}

const toneClass = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  neutral: "bg-on-surface-variant",
} as const;

const StatusIndicator = React.forwardRef<HTMLSpanElement, StatusIndicatorProps>(
  ({ tone = "success", busy = false, busyLabel, className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="status-indicator"
      data-tone={tone}
      data-busy={busy ? "" : undefined}
      className={cn("inline-flex size-4 shrink-0 items-center justify-center", className)}
      {...props}
    >
      {busy ? (
        <Spinner size="sm" label={busyLabel} />
      ) : (
        <span
          aria-hidden="true"
          data-slot="status-indicator-dot"
          className={cn("size-2 rounded-full", toneClass[tone])}
        />
      )}
    </span>
  ),
);
StatusIndicator.displayName = "StatusIndicator";

export { StatusIndicator };
