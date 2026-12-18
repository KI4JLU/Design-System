import * as React from "react";
import { cn } from "../lib/utils";
import { Label } from "./label";
import { Switch } from "./switch";

/**
 * One setting that is on or off, in a side panel: an icon and its label on the start side, the
 * `Switch` on the end. 40px high, inset like a `NavItem` row, so a `PanelSection` of switch rows
 * and link rows lines up. The label is the switch's accessible name and a click on it toggles.
 * In a `SettingsDialog` use `SettingsRow` instead, the ruled row of a settings dialog.
 *
 * The switch comes first in the DOM and the row is laid out reversed, so `peer-disabled` greys the
 * label together with the switch and the tab order stays "the switch".
 *
 * ```tsx
 * <SwitchRow icon={<RefreshCw />} label="Live-Übersetzung" checked={live} onCheckedChange={setLive} />
 * ```
 */
export interface SwitchRowProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "children"> {
  /** The row's name; also the switch's accessible name. */
  label: React.ReactNode;
  /** A 16–18px icon before the label; decorative, hidden from screenreaders. */
  icon?: React.ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** The switch's id; generated when left out. */
  switchId?: string;
}

const SwitchRow = React.forwardRef<HTMLDivElement, SwitchRowProps>(
  ({ label, icon, checked, onCheckedChange, disabled, switchId, className, ...props }, ref) => {
    const generated = React.useId();
    const id = switchId ?? generated;
    return (
      <div
        ref={ref}
        data-slot="switch-row"
        className={cn("flex min-h-10 flex-row-reverse items-center justify-between gap-3 px-3", className)}
        {...props}
      >
        <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} className="peer" />
        <Label
          htmlFor={id}
          className="flex min-w-0 items-center gap-3 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 [&_svg]:shrink-0"
        >
          {icon ? <span aria-hidden="true" className="contents">{icon}</span> : null}
          {/* `truncate` clips the line box: label-sm sets its leading to the font size, which cuts off the dots of „Ü". */}
          <span className="truncate leading-4">{label}</span>
        </Label>
      </div>
    );
  },
);
SwitchRow.displayName = "SwitchRow";

export { SwitchRow };
