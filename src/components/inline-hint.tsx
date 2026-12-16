import * as React from "react";
import { Info } from "lucide-react";
import { cn } from "../lib/utils";

/**
 * A quiet line of extra information under a control or an area: an info icon and muted text, no
 * box, no fill (0.134.0). For what the reader may want to know but need not act on — „files you
 * upload elsewhere show up here too". A message that needs attention, or a status, is an `Alert`.
 *
 * Static text: no live region, the icon is decorative (`aria-hidden`). `icon` replaces the info
 * icon (16px), `icon={null}` drops it. The text wraps beside the icon, which stays on the first line.
 */
export interface InlineHintProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** Default: lucide `Info`. `null`: no icon. */
  icon?: React.ReactNode;
}

const InlineHint = React.forwardRef<HTMLParagraphElement, InlineHintProps>(
  ({ className, icon, children, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="inline-hint"
      className={cn("m-0 flex items-start gap-2 text-sm text-on-surface-variant", className)}
      {...props}
    >
      {icon !== null && (
        // 16px on the first line's centre (a 20px line): `mt-0.5`.
        <span aria-hidden="true" className="mt-0.5 flex shrink-0 [&>svg]:size-4">
          {icon ?? <Info />}
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </p>
  ),
);
InlineHint.displayName = "InlineHint";

export { InlineHint };
