import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "../lib/utils";
import { IconAction } from "./icon-action";

export interface InlineConfirmProps {
  /** The action's name: the trigger's accessible name and tooltip („Beispiel löschen"). */
  label: string;
  /** The trigger's icon (a trash can). Decorative: the name is `label`. */
  icon: React.ReactNode;
  /** Runs on the second step, the ✓. */
  onConfirm: () => void;
  /** Name of the ✓. Default „Bestätigen". */
  confirmLabel?: string;
  /** Name of the ✕. Default „Abbrechen". */
  cancelLabel?: string;
  /**
   * The trigger's look, always one of the delete variants (COMPONENT_GUIDELINES.md, delete actions).
   * Default `ghost-destructive`: red at rest, the error container on hover.
   */
  variant?: "ghost-destructive" | "destructive-outline" | "destructive";
  className?: string;
}

/**
 * A small action that asks once, in its own place: the icon button turns into a pair — ✕ to
 * cancel, ✓ to confirm — framed together, where it stood. For a removal inside a panel that a
 * dialog over the page would be too heavy for (a sample of a voice, a row of a small list), as
 * ki-chat's transcript page does it. A removal the user cannot easily undo, or one that reaches
 * other people's data, still takes the confirm dialog.
 *
 * Keyboard: the ✕ takes the focus when the pair opens, so an Enter pressed twice cancels instead
 * of deleting; Escape cancels too; after either the focus is back on the trigger.
 */
function InlineConfirm({
  label,
  icon,
  onConfirm,
  confirmLabel = "Bestätigen",
  cancelLabel = "Abbrechen",
  variant = "ghost-destructive",
  className,
}: InlineConfirmProps) {
  const [asking, setAsking] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const cancel = React.useRef<HTMLButtonElement>(null);
  // Where the focus goes once the pair or the trigger is on screen again.
  const focusNext = React.useRef<"cancel" | "trigger" | null>(null);

  React.useEffect(() => {
    if (focusNext.current === "cancel") cancel.current?.focus();
    if (focusNext.current === "trigger") trigger.current?.focus();
    focusNext.current = null;
  }, [asking]);

  const close = (): void => {
    focusNext.current = "trigger";
    setAsking(false);
  };
  const group = React.useRef<HTMLDivElement>(null);

  // Escape cancels the question first, also inside a dialog: Radix listens on the document in the
  // capture phase, so the window's capture phase comes before it and the dialog stays open.
  React.useEffect(() => {
    if (!asking) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape" || !group.current?.contains(document.activeElement)) return;
      event.stopPropagation();
      event.preventDefault();
      focusNext.current = "trigger";
      setAsking(false);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [asking]);

  if (!asking) {
    return (
      <IconAction
        ref={trigger}
        size="icon-sm"
        variant={variant}
        label={label}
        className={className}
        onClick={() => {
          focusNext.current = "cancel";
          setAsking(true);
        }}
      >
        {icon}
      </IconAction>
    );
  }

  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      data-slot="inline-confirm"
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--ui-radius-control)] border border-outline-variant bg-surface-container-low p-0.5",
        className,
      )}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        close();
      }}
    >
      <IconAction ref={cancel} size="icon-sm" variant="ghost" label={cancelLabel} onClick={close}>
        <X aria-hidden="true" />
      </IconAction>
      <IconAction
        size="icon-sm"
        variant="destructive"
        label={confirmLabel}
        onClick={() => {
          // The trigger comes back while the removal is pending or failed: the focus goes to it.
          focusNext.current = "trigger";
          setAsking(false);
          onConfirm();
        }}
      >
        <Check aria-hidden="true" />
      </IconAction>
    </div>
  );
}

export { InlineConfirm };
