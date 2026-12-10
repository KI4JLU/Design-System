import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../lib/utils";

export interface EyebrowProps extends React.HTMLAttributes<HTMLElement> {
  /** `default`: the label of a block („VORSCHAU" over a card's content). `muted`: a quieter one (a group in a list, a field's caption). */
  tone?: "default" | "muted";
  /** Render the single child element instead of a `span` — an `<h2>`/`<h3>` when the label names a section. */
  asChild?: boolean;
}

/**
 * The small capital label over a block: 12px, semibold, wide tracking, upper case. It names what
 * follows („VORSCHAU", „HERUNTERLADEN ALS", „MEINE VORLAGEN") without the weight of a heading.
 * A `span` by default; when it names a section of the page, `asChild` puts the look on a heading
 * (`<Eyebrow asChild><h2>…</h2></Eyebrow>`), the level being the call site's choice. The text is
 * written in normal case: the capitals are the style, so a screen reader does not spell it.
 */
const Eyebrow = React.forwardRef<HTMLElement, EyebrowProps>(({ className, tone = "default", asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      ref={ref as React.Ref<HTMLSpanElement>}
      data-slot="eyebrow"
      className={cn(
        // `m-0`: as a heading the element would bring the user agent's margin.
        "m-0 text-xs font-semibold uppercase tracking-wider",
        tone === "muted" ? "text-on-surface-variant" : "text-on-surface",
        className,
      )}
      {...props}
    />
  );
});
Eyebrow.displayName = "Eyebrow";

export { Eyebrow };
