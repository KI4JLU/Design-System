import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Button } from "./button"
import { Input } from "./input"
import { Textarea } from "./textarea"
import { promptInputControlShape } from "./prompt-input-variants"

/**
 * `size="sm"`: a small field in a dense editor (ki-chat's „Start: 02:20"), 28px high on the field
 * surface without the card shadow, the control radius; its label (`InputGroupAddon`) small and
 * semibold, the value small, bold and centred in the room the label leaves.
 */
function InputGroup({ className, size = "default", ...props }: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(
        "group/input-group border-outline-variant relative flex w-full items-center border outline-none transition-[color,box-shadow]",
        size === "sm"
          ? [
              // A one-line field only: a textarea keeps its own height and padding.
              "h-7 rounded-[var(--ui-radius-control)] bg-field has-[>textarea]:h-auto",
              "[&>[data-slot=input-group-addon]]:py-0 [&>[data-slot=input-group-addon]]:pl-2 [&>[data-slot=input-group-addon]]:text-xs [&>[data-slot=input-group-addon]]:font-semibold",
              "[&>input[data-slot=input-group-control]]:h-full [&>input[data-slot=input-group-control]]:px-2 [&>input[data-slot=input-group-control]]:text-center [&>input[data-slot=input-group-control]]:text-xs [&>input[data-slot=input-group-control]]:font-bold [&>input[data-slot=input-group-control]]:tabular-nums",
            ]
          : "shadow-card h-9 rounded-xl has-[>textarea]:h-auto",

        // Variants based on alignment.
        "has-[>[data-align=inline-start]]:[&>input]:pl-2",
        "has-[>[data-align=inline-end]]:[&>input]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",

        // Focus state.
        "has-[[data-slot=input-group-control]:focus-visible]:ring-(length:--field-focus-halo) has-[[data-slot=input-group-control]:focus-visible]:ring-primary/10",

        // Error state.
        "has-[[data-slot][aria-invalid=true]]:ring-error/10 has-[[data-slot][aria-invalid=true]]:border-error",

        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "text-on-surface-variant flex h-auto cursor-text select-none items-center justify-center gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-action [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.4rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "[.border-b]:pb-3 order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5",
        "block-end":
          "[.border-t]:pt-3 order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  // Circles, like every control inside the composer.
  cn("flex items-center gap-2 py-0 text-sm shadow-none [&>svg:not([class*='size-'])]:size-5", promptInputControlShape),
  {
    variants: {
      size: {
        xs: "h-6 gap-1 px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 px-2.5 has-[>svg]:px-2.5",
        "icon-xs":
          "size-6 p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
        // A labelled action in the composer's lane ("Next question"): the
        // height of its 40px icon buttons, a full pill like the frame.
        pill: "h-10 gap-1 px-4 has-[>svg]:ps-3 font-medium",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-on-surface-variant flex items-center gap-2 text-sm [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      variant="inline"
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      variant="inline"
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
