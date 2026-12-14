import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

/**
 * Labeled dropdown button for a single filter/sort dimension above a list —
 * shows the active option in its own label once it differs from the default
 * (e.g. "Filter (Aktiv)"). Pair with `ListToolbar`. Value/onChange stay plain `string` (like
 * `SegmentedControl`) — narrow at the call site with `as YourUnionType`.
 */
export interface FilterMenuOption {
  value: string;
  label: string;
}

export interface FilterMenuProps {
  /** Before the label. Optional with `showValue`, whose label says what the menu sets. */
  icon?: LucideIcon;
  label: string;
  options: FilterMenuOption[];
  value: string;
  defaultValue: string;
  onChange: (value: string) => void;
  /**
   * Always show the chosen option, as „Sortieren: Name ▾" — for a sort order,
   * which always has a value worth reading. Default: only once it differs
   * from `defaultValue`, in brackets.
   */
  showValue?: boolean;
}

function FilterMenu({ icon: Icon, label, options, value, defaultValue, onChange, showValue = false }: FilterMenuProps) {
  const isActive = value !== defaultValue;
  const current = options.find((option) => option.value === value)?.label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="w-full flex-1 lg:w-auto lg:flex-none">
          {Icon && <Icon className="text-[16px]" width="1em" height="1em" aria-hidden />}
          {showValue ? `${label}: ${current ?? ""}` : label}
          {!showValue && isActive && <span>({current})</span>}
          {showValue && <ChevronDown className="text-[16px]" width="1em" height="1em" aria-hidden />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            selected={value === option.value}
            onSelect={() => onChange(option.value)}
          >
            {option.label}
            {value === option.value && <Check className="ml-auto text-[16px]" width="1em" height="1em" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { FilterMenu };
