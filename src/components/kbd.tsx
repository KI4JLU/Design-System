import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Keyboard key hint ("⌘ K", "Esc"). The shadcn `Kbd`
 * (https://ui.shadcn.com/docs/components/base/kbd) on this library's tokens.
 * Decorative and non-interactive (`pointer-events-none`, `select-none`); the
 * control it annotates carries the accessible name, e.g. via
 * `aria-keyshortcuts`. Inside `TooltipContent` it switches to the tooltip's
 * on-primary colors.
 */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded bg-fill px-1 font-sans text-xs font-medium text-on-fill select-none [&_svg:not([class*='size-'])]:size-3",
        "in-data-[slot=tooltip-content]:bg-on-primary/20 in-data-[slot=tooltip-content]:text-on-primary",
        className,
      )}
      {...props}
    />
  );
}

/** Groups several `Kbd` into one chord ("⌘" "K"). */
function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  );
}

export interface KbdHint {
  /** The keys, each drawn as a `Kbd` (e.g. `["↵"]`, `["↑", "↓"]`, `["Tab"]`). */
  keys: string[];
  /** The word next to the keys; dropped inside an `@container` narrower than 28rem. */
  label: string;
}

export interface KbdHintsProps extends Omit<React.ComponentProps<"div">, "children"> {
  hints: KbdHint[];
}

/**
 * A row of key hints („↵ Öffnen", „Tab Suchen"), end-aligned, wrapping
 * rather than overflowing. Inside an `@container` narrower than 28rem the
 * words go and the keys stay. Decorative (`aria-hidden`): name a key the
 * control's role does not imply on the control itself
 * (`aria-keyshortcuts`, `aria-describedby`). `ComboboxFooter` and
 * `DialogPaletteHints` draw their hints with it.
 */
function KbdHints({ hints, className, ...props }: KbdHintsProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="kbd-hints"
      className={cn("flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1", className)}
      {...props}
    >
      {hints.map((hint) => (
        <span key={hint.keys.join("+") + hint.label} data-slot="kbd-hint" className="inline-flex shrink-0 items-center gap-1.5">
          {hint.keys.length > 1 ? (
            <KbdGroup>{hint.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}</KbdGroup>
          ) : (
            <Kbd>{hint.keys[0]}</Kbd>
          )}
          <span className="@max-[28rem]:hidden">{hint.label}</span>
        </span>
      ))}
    </div>
  );
}

export { Kbd, KbdGroup, KbdHints };
