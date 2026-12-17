import * as React from "react";
import { Info } from "lucide-react";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger, type TooltipContentProps } from "./tooltip";

export interface InfoHintProps extends Omit<
  ButtonProps,
  "aria-describedby" | "aria-label" | "asChild" | "children" | "disabled" | "size" | "type" | "variant"
> {
  /** The button's accessible name, e.g. „Mehr zum Kontext“. */
  label: string;
  /** The explanation: plain text, no links or buttons. */
  children: React.ReactNode;
  side?: TooltipContentProps["side"];
  align?: TooltipContentProps["align"];
}

/**
 * An info icon beside a title or a label, with an explanation that would be too loud
 * as a box of its own. The dark tooltip opens on hover and keyboard focus and, unlike a plain
 * `Tooltip`, on a click or tap too, so the text is in reach on touch. For rich or interactive
 * content use `Popover`.
 *
 * In a `Popover` or `Dialog` it can be the first control and would open as it takes the focus:
 * send the initial focus to the panel with `onOpenAutoFocus`.
 */
const InfoHint = React.forwardRef<HTMLButtonElement, InfoHintProps>(
  ({ label, children, side, align, className, onPointerDown, onClick, ...props }, ref) => {
    const [open, setOpen] = React.useState(false);
    const tapOnOpen = React.useRef(false);
    return (
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger
          asChild
          onPointerDown={(event) => {
            // Radix closes on press. A mouse keeps what hovering opened; a second tap closes.
            tapOnOpen.current = open && event.pointerType === "touch";
          }}
          onClick={(event) => {
            if (event.defaultPrevented) return;
            event.preventDefault();
            setOpen(!tapOnOpen.current);
            tapOnOpen.current = false;
          }}
        >
          <Button
            ref={ref}
            type="button"
            variant="bare"
            size="icon-sm"
            aria-label={label}
            // Taller than a line of text; the margin keeps it from stretching the title's row.
            className={cn("-my-1.5 shrink-0", className)}
            onPointerDown={onPointerDown}
            onClick={onClick}
            {...props}
          >
            <Info aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent tone="dark" side={side} align={align} collisionPadding={16}>
          {children}
        </TooltipContent>
      </Tooltip>
    );
  },
);
InfoHint.displayName = "InfoHint";

export { InfoHint };
