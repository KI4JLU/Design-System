import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cn } from "../lib/utils"

/**
 * shadcn/ui `progress` (https://ui.shadcn.com/r/styles/new-york-v4/progress.json), imported with
 * `shadcn add`: a bar for a known share of work done, e.g. a file's upload. Radix gives it
 * `role="progressbar"` with `aria-valuenow`; name it with `aria-label`, since a bar says nothing
 * of what it measures.
 *
 * DS fixes (their own commit after the import): upstream takes `value` out of the props and never
 * hands it to Radix, so the bar had no `aria-valuenow` and read as indeterminate; and it treats
 * `value` as a percentage whatever `max` is, so the bar and what a screen reader hears differed.
 */
function Progress({
  className,
  value,
  max: givenMax = 100,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  // One range and one value for the bar and for Radix: a maximum that is no number above 0 is
  // Radix's own 100, and a value beyond the range is the end of it, not a bar that looks complete
  // while it is announced as indeterminate.
  const max = givenMax > 0 ? givenMax : 100;
  const shown = value === undefined || value === null ? value : Math.min(Math.max(value, 0), max);
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={shown}
      max={max}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 bg-primary transition-all"
        style={{ transform: `translateX(-${100 - ((shown ?? 0) / max) * 100}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
