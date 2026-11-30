import * as React from "react";
import { Button, type ButtonProps } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

export interface IconActionProps extends Omit<ButtonProps, "aria-label" | "asChild" | "children"> {
  /** The action's name: the button's accessible name and, unless `tooltip` says otherwise, its tooltip. */
  label: string;
  /** The tooltip when it should say something other than `label` (a confirmation, a shortcut). */
  tooltip?: React.ReactNode;
  /** Controls the tooltip (`CopyButton` keeps it open while it confirms). Leave out for hover and focus. */
  tooltipOpen?: boolean;
  onTooltipOpenChange?: (open: boolean) => void;
  /** The icon. Decorative: the name is `label`. */
  children: React.ReactNode;
}

/**
 * An icon-only button with its name as a tooltip. The tooltip is a hint, not the name: `label`
 * is also the accessible name (`aria-label`), so touch and screenreader users have it without
 * the tooltip. Defaults to the ghost `icon` button; anything a `Button` takes (`onClick`,
 * `disabled`, `aria-expanded`, `aria-controls`, ...) passes through.
 */
const IconAction = React.forwardRef<HTMLButtonElement, IconActionProps>(
  (
    {
      label,
      tooltip,
      tooltipOpen,
      onTooltipOpenChange,
      variant = "ghost",
      size = "icon",
      type = "button",
      children,
      ...props
    },
    ref,
  ) => (
    <Tooltip open={tooltipOpen} onOpenChange={onTooltipOpenChange}>
      <TooltipTrigger asChild>
        <Button ref={ref} type={type} variant={variant} size={size} aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltip ?? label}</TooltipContent>
    </Tooltip>
  ),
);
IconAction.displayName = "IconAction";

export { IconAction };
