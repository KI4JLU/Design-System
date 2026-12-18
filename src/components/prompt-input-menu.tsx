import * as React from "react";

import { cn } from "../lib/utils";
import { PromptInputMenuContext, useMenuContext, type MenuContext } from "./prompt-input-menu-context";

/*
 * PromptInputMenu — a list that slides out from behind the composer while the
 * text stays focused: a slash-command or skill picker. The list is a tray
 * behind the composer's frame — inset from its sides, its lower edge tucked
 * under the frame — not a popover over it. The text field drives it through
 * `usePromptInputMenu` (↑/↓ move, ↵ or Tab picks, Esc closes) and points at
 * the highlighted option with `aria-activedescendant`. The consumer decides
 * which options match what was typed; the menu does not filter.
 *
 *   <PromptInputMenu open={…} onOpenChange={…}>
 *     <PromptInputMenuContent label="Skills">…groups and items…</PromptInputMenuContent>
 *     <PromptInputMenuAnchor><PromptInput …/></PromptInputMenuAnchor>
 *   </PromptInputMenu>
 */

export interface PromptInputMenuProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  open: boolean;
  /** Called with false on a pointer press outside the menu and its composer. */
  onOpenChange: (open: boolean) => void;
  /** The highlighted option's `value`; the first option while it names none. */
  value?: string;
  onValueChange?: (value: string) => void;
}

const OPTION = '[data-slot="prompt-input-menu-item"]:not([aria-disabled="true"])';

function PromptInputMenu({ open, onOpenChange, value: valueProp, onValueChange, className, children, ...props }: PromptInputMenuProps) {
  const [own, setOwn] = React.useState("");
  const value = valueProp ?? own;
  const setValue = React.useCallback((v: string) => {
    setOwn(v);
    onValueChange?.(v);
  }, [onValueChange]);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const listId = React.useId();
  const [activeId, setActiveId] = React.useState<string>();
  React.useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, onOpenChange]);
  const ctx = React.useMemo<MenuContext>(
    () => ({ open, setOpen: onOpenChange, value, setValue, listRef, listId, activeId, setActiveId }),
    [open, onOpenChange, value, setValue, listId, activeId],
  );
  return (
    <PromptInputMenuContext.Provider value={ctx}>
      <div ref={rootRef} data-slot="prompt-input-menu" data-open={open || undefined} className={cn("relative isolate", className)} {...props}>
        {children}
      </div>
    </PromptInputMenuContext.Provider>
  );
}

/** Holds the composer, above the tray. */
function PromptInputMenuAnchor({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="prompt-input-menu-anchor" className={cn("relative z-[1]", className)} {...props} />;
}

export interface PromptInputMenuContentProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The list's accessible name ("Skills"). */
  label: string;
  children?: React.ReactNode;
}

/** The tray, shown while the menu is open. */
function PromptInputMenuContent({ label, children, className, ...props }: PromptInputMenuContentProps) {
  const { open } = useMenuContext("PromptInputMenuContent");
  if (!open) return null;
  return (
    <div
      data-slot="prompt-input-menu-content"
      className={cn(
        // Inset 2.5rem from the composer's sides; its last 1.5rem run under the frame.
        "absolute inset-x-10 bottom-[calc(100%-1.5rem)] z-0 overflow-hidden rounded-t-[var(--ui-radius-box)] border border-b-0 border-outline-variant bg-surface-container-low pb-6 text-on-surface",
        "shadow-[0_-2px_8px_rgb(0_0_0/0.04),0_12px_40px_rgb(0_0_0/0.16)]",
        className,
      )}
      {...props}
    >
      <MenuList label={label}>{children}</MenuList>
    </div>
  );
}

/**
 * The listbox. After each render it keeps the highlight on an option — the
 * requested one while it is listed, else the first — and hands the option's
 * id to the text field (`aria-activedescendant`). Fades its last lines while
 * more is below.
 */
function MenuList({ label, children }: { label: string; children?: React.ReactNode }) {
  const { value, setValue, listRef, listId, setActiveId } = useMenuContext("PromptInputMenuContent");
  const [scrollable, setScrollable] = React.useState(false);
  React.useLayoutEffect(() => {
    const options = Array.from(listRef.current?.querySelectorAll<HTMLElement>(OPTION) ?? []);
    // The requested option, else the first: the same fallback the keys use.
    const current = options.find(el => el.getAttribute("data-value") === value) ?? options[0];
    if (current && current.getAttribute("data-value") !== value) setValue(current.getAttribute("data-value") ?? "");
    setActiveId(current?.id);
  });
  React.useEffect(() => () => setActiveId(undefined), [setActiveId]);
  React.useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const measure = () => setScrollable(el.scrollHeight > el.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [listRef]);
  return (
    <div
      ref={listRef}
      id={listId}
      role="listbox"
      aria-label={label}
      data-slot="prompt-input-menu-list"
      data-scrollable={scrollable || undefined}
      className={cn(
        "max-h-80 overflow-y-auto overscroll-contain p-1.5 [scrollbar-color:var(--color-outline-variant)_transparent] [scrollbar-width:thin]",
        "data-[scrollable]:pb-8 data-[scrollable]:[mask-image:linear-gradient(to_bottom,#000_calc(100%-2.75rem),transparent)]",
      )}
    >
      <div>{children}</div>
    </div>
  );
}

export interface PromptInputMenuGroupProps extends React.ComponentProps<"div"> {
  heading: React.ReactNode;
}

/** A section of the list under a heading (the skills' source). */
function PromptInputMenuGroup({ heading, className, children, ...props }: PromptInputMenuGroupProps) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} data-slot="prompt-input-menu-group" className={cn("group/menu-group", className)} {...props}>
      <div
        id={id}
        data-slot="prompt-input-menu-group-heading"
        className="px-3 pt-3 pb-1 text-xs leading-4 font-medium text-on-surface-variant group-first/menu-group:pt-1"
      >
        {heading}
      </div>
      {children}
    </div>
  );
}

export interface PromptInputMenuItemProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Identifies the option; what `value` / `onValueChange` carry. */
  value: string;
  /** Runs on click, ↵ or Tab. */
  onSelect?: (value: string) => void;
  disabled?: boolean;
}

/** One option: label and description on a line. */
function PromptInputMenuItem({ value, onSelect, disabled, className, onPointerMove, onPointerDown, onClick, ...props }: PromptInputMenuItemProps) {
  const { value: highlighted, setValue } = useMenuContext("PromptInputMenuItem");
  const id = React.useId();
  const selected = highlighted === value;
  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      data-slot="prompt-input-menu-item"
      data-value={value}
      data-selected={selected || undefined}
      onPointerMove={e => {
        onPointerMove?.(e);
        if (!disabled && !selected) setValue(value);
      }}
      // The text field keeps the focus.
      onPointerDown={e => {
        onPointerDown?.(e);
        e.preventDefault();
      }}
      onClick={e => {
        onClick?.(e);
        if (!disabled) onSelect?.(value);
      }}
      className={cn(
        "flex w-full cursor-pointer select-none items-baseline gap-3 rounded-[10px] px-3 py-2 text-sm leading-5 outline-none aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[selected]:bg-surface-container-high",
        className,
      )}
      {...props}
    />
  );
}

function PromptInputMenuItemLabel({ className, ...props }: React.ComponentProps<"span">) {
  // Shrinks before it overflows: a long label is cut, never pushed out of the row.
  return <span data-slot="prompt-input-menu-item-label" className={cn("min-w-0 max-w-full truncate font-semibold", className)} {...props} />;
}

/** Cut to the line it has. */
function PromptInputMenuItemDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="prompt-input-menu-item-description"
      className={cn("min-w-0 flex-1 truncate text-on-surface-variant", className)}
      {...props}
    />
  );
}

/** Shown while the list has no option. */
function PromptInputMenuEmpty({ className, ...props }: React.ComponentProps<"p">) {
  const { listRef } = useMenuContext("PromptInputMenuEmpty");
  const [hasOptions, setHasOptions] = React.useState(false);
  // A passive effect: the list's ref, on an ancestor, is attached only after this
  // component's layout effects have run.
  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const check = () => setHasOptions(!!list.querySelector('[data-slot="prompt-input-menu-item"]'));
    check();
    const observer = new MutationObserver(check);
    observer.observe(list, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [listRef]);
  if (hasOptions) return null;
  return (
    <p
      role="presentation"
      data-slot="prompt-input-menu-empty"
      className={cn("m-0 px-4 py-6 text-center text-sm text-on-surface-variant", className)}
      {...props}
    />
  );
}

export {
  PromptInputMenu,
  PromptInputMenuAnchor,
  PromptInputMenuContent,
  PromptInputMenuGroup,
  PromptInputMenuItem,
  PromptInputMenuItemLabel,
  PromptInputMenuItemDescription,
  PromptInputMenuEmpty,
};
