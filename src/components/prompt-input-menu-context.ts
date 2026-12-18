import * as React from "react";

export interface MenuContext {
  open: boolean;
  setOpen: (open: boolean) => void;
  value: string;
  setValue: (value: string) => void;
  listRef: React.RefObject<HTMLDivElement | null>;
  listId: string;
  activeId: string | undefined;
  setActiveId: (id: string | undefined) => void;
}

export const PromptInputMenuContext = React.createContext<MenuContext | null>(null);

export function useMenuContext(part: string) {
  const ctx = React.useContext(PromptInputMenuContext);
  if (!ctx) throw new Error(`${part} must be used inside PromptInputMenu`);
  return ctx;
}

/**
 * For the composer's text field, inside `PromptInputMenu`: the list
 * attributes (`aria-controls`, `aria-activedescendant`) and `onKeyDown`, which returns true when the menu took the key
 * (then the field must not act on it, e.g. not send on ↵).
 */
export function usePromptInputMenu() {
  const { open, setOpen, value, setValue, listRef, activeId, listId } = useMenuContext("usePromptInputMenu");
  const onKeyDown = React.useCallback((e: React.KeyboardEvent<HTMLElement>): boolean => {
    // keyCode 229: a key an input method is still composing (Safari reports isComposing false).
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Safari's IME Enter is only seen by keyCode
    if (!open || e.nativeEvent.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return false;
    // Letters go to the field untouched: the options are read only for the keys the menu takes.
    if (!["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(e.key)) return false;
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-slot="prompt-input-menu-item"]:not([aria-disabled="true"])') ?? []);
    // A highlight that went (filtered out) falls back to the first option, as the list shows it.
    const requested = items.findIndex(el => el.getAttribute("data-value") === value);
    const current = requested < 0 && items.length ? 0 : requested;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!items.length) return true;
        const step = e.key === "ArrowDown" ? 1 : -1;
        const next = items[(current + step + items.length) % items.length];
        setValue(next.getAttribute("data-value") ?? "");
        next.scrollIntoView({ block: "nearest" });
        return true;
      }
      case "Enter":
      case "Tab": {
        if (e.shiftKey || current < 0) return false;
        e.preventDefault();
        items[current].click();
        return true;
      }
      case "Escape":
        e.preventDefault();
        setOpen(false);
        return true;
      default:
        return false;
    }
  }, [open, setOpen, value, setValue, listRef]);
  // The field stays a textbox — it is the chat's message field first, the
  // list is a helper — and points at the list and its highlighted option
  // only while the list is open.
  const inputProps = {
    "aria-autocomplete": "list" as const,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": open ? activeId : undefined,
  };
  return { onKeyDown, inputProps };
}

