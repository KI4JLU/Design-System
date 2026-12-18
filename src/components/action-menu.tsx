import * as React from "react";
import { ArrowUpRight, Check, MoreHorizontal } from "lucide-react";
import { cn } from "../lib/utils";
import { Badge } from "./badge";
import { Button, type ButtonProps } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export interface ActionMenuItem {
  label: string;
  /** Decorative — pass it with `aria-hidden="true"`; the label carries the action. */
  icon?: React.ReactNode;
  /** Required unless the item opens a `submenu`. */
  onSelect?: (e: Event) => void;
  /**
   * Nested choices: the item becomes a submenu trigger (with its chevron) —
   * e.g. a setting with a few values ("Synchronisation" → manual / daily).
   */
  submenu?: ActionMenuItem[];
  /** The current value among its siblings: primary text and a trailing check. */
  checked?: boolean;
  /** Delete and remove: red, like every delete action. Put it last, after a separator. */
  destructive?: boolean;
  /**
   * For an action that is unavailable for the moment. An action the user may
   * never do is left out of the list instead.
   */
  disabled?: boolean;
  /** Draw a separator above this item. */
  separatorBefore?: boolean;
  /**
   * A short neutral pill at the end of the row, e.g. "Admin" on an action only
   * administrators see. Part of the item's accessible name.
   */
  badge?: string;
  /**
   * The item leaves the current page (e.g. opens the topic on its settings):
   * a trailing ↗. Items that open a dialog and keep the page end in „…" in
   * their label instead.
   */
  opensPage?: boolean;
}

export interface ActionMenuProps {
  actions: ActionMenuItem[];
  /**
   * Accessible name of the ⋮ trigger. Include the item („Aktionen:
   * Prüfungsordnung"): a page with twenty cards otherwise has twenty buttons
   * all called „Aktionen".
   */
  label: string;
  /** Classes for the trigger button (size, shape). */
  triggerClassName?: string;
  /**
   * The trigger's Button variant; `ghost` by default. Another one makes it
   * the menu half of a split button (ButtonGroup), e.g. `default` beside a
   * primary action.
   */
  variant?: ButtonProps["variant"];
  align?: "start" | "center" | "end";
}

/**
 * The ⋮ overflow menu of a card or list row: a ghost icon trigger and a
 * dropdown of labelled actions. Renders nothing when `actions` is empty.
 * Built from data, so every such menu in an app looks and behaves the same.
 *
 * Its React events still bubble through the host (the menu is portaled, but
 * React bubbles along the component tree), so a clickable host must ignore
 * clicks from `[role="menu"]` / `[role="menuitem"]` and the trigger button.
 */
export function ActionMenu(props: ActionMenuProps) {
  /* The dropdown is set up on first use. Until then the trigger is a plain
     button that looks and reads the same: a list of a few hundred rows, each
     with its own menu, then carries one button per row instead of a dropdown
     per row. Opening it — pointer down, Enter, Space or ↓, as on the real
     trigger — swaps the dropdown in, already open. */
  const [used, setUsed] = React.useState(false);
  if (props.actions.length === 0) return null;
  if (used) return <ActionMenuDropdown {...props} defaultOpen />;
  const { label, triggerClassName, variant = "ghost" } = props;
  return (
    <Button
      variant={variant}
      size="icon"
      className={cn("shrink-0", triggerClassName)}
      aria-label={label}
      aria-haspopup="menu"
      aria-expanded={false}
      data-state="closed"
      onPointerDown={(e) => {
        if (e.button !== 0 || e.ctrlKey) return;
        // As the real trigger does: the menu, not the button, takes the focus.
        e.preventDefault();
        setUsed(true);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " " && e.key !== "ArrowDown") return;
        e.preventDefault();
        setUsed(true);
      }}
      // Whatever else activates a button (assistive technology, a scripted click).
      onClick={() => setUsed(true)}
    >
      <MoreHorizontal aria-hidden="true" className="size-4" />
    </Button>
  );
}

function ActionMenuDropdown({
  actions, label, triggerClassName, variant = "ghost", align = "end", defaultOpen,
}: ActionMenuProps & { defaultOpen?: boolean }) {
  // Closed by a click elsewhere, the menu does not hand focus back to its
  // trigger: the user has moved on, and a returned focus would draw the
  // trigger's focus ring and keep its host's focus-driven extras (a hover
  // preview, the revealed ⋯) up. Closed by Esc or a chosen item, focus returns
  // as usual — the keyboard path.
  const closedOutside = React.useRef(false);
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size="icon" className={cn("shrink-0", triggerClassName)} aria-label={label}>
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        onPointerDownOutside={() => {
          closedOutside.current = true;
        }}
        onCloseAutoFocus={(e) => {
          if (closedOutside.current) e.preventDefault();
          closedOutside.current = false;
        }}
      >
        <ActionMenuItems actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The rows of an ActionMenu (and of each of its submenus). */
function ActionMenuItems({ actions }: { actions: ActionMenuItem[] }) {
  return (
    <>
      {actions.map((a, i) => (
        <React.Fragment key={a.label}>
          {a.separatorBefore && i > 0 && <DropdownMenuSeparator />}
          {a.submenu ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger disabled={a.disabled}>
                {a.icon}
                {a.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <ActionMenuItems actions={a.submenu} />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : (
            <DropdownMenuItem
              variant={a.destructive ? "destructive" : undefined}
              selected={a.checked}
              disabled={a.disabled}
              onSelect={a.onSelect}
              // With a badge the name is set explicitly: from the content, the
              // two inline fragments would join without a space. Typeahead
              // still matches the label alone.
              aria-label={a.badge ? `${a.label} (${a.badge})` : undefined}
              aria-current={a.checked ? "true" : undefined}
              textValue={a.label}
            >
              {a.icon}
              {a.label}
              {a.badge && <Badge className="ml-auto">{a.badge}</Badge>}
              {a.checked && <Check aria-hidden="true" className="ml-auto !size-4" />}
              {a.opensPage && <ArrowUpRight aria-hidden="true" data-testid="action-menu-opens-page" className="ml-auto !size-4 text-on-surface-variant" />}
            </DropdownMenuItem>
          )}
        </React.Fragment>
      ))}
    </>
  );
}
