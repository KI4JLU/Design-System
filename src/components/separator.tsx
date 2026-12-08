import * as React from "react"
import { cn } from "../lib/utils"
import * as SeparatorPrimitive from "@radix-ui/react-separator"

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-outline-variant data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      )}
      {...props}
    />
  )
}

/**
 * A horizontal rule with content on it: a centred line of text between two
 * blocks („38 ältere Nachrichten zusammengefasst · 14:32"), or a control that
 * acts on what the rule separates (a ghost `Button` that opens a summary).
 * DS-own; the rules are decorative, the content carries the meaning.
 */
function LabeledSeparator({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="labeled-separator"
      className={cn("flex w-full items-center gap-3 text-[0.8125rem] text-on-surface-variant", className)}
      {...props}
    >
      <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-outline-variant" />
      <span data-slot="labeled-separator-label" className="flex min-w-0 items-center gap-1.5">
        {children}
      </span>
      <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-outline-variant" />
    </div>
  )
}

export { Separator, LabeledSeparator }
