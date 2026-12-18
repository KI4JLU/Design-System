import * as React from "react";
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import { ChevronDownIcon, XIcon } from "lucide-react";

import { cn } from "../lib/utils";
import { Kbd } from "./kbd";
import { PromptInputTray, PromptInputTrayScroll } from "./prompt-input-tray";
import { promptInputTrayRow, promptInputTrayRowHover } from "./prompt-input-variants";

/*
 * PromptInputDrawer — a panel attached to the top of the composer that asks
 * the user something before the composer is used again: an agent's question,
 * one at a time. It is the same tray as PromptInputMenu — inset from the
 * composer's sides, its lower edge tucked under the frame — but in the flow,
 * so the transcript makes room for it. Its header row folds the body away
 * (the header then shows the question in one line) and can dismiss it.
 *
 *   <PromptInputDrawer open={expanded} onOpenChange={setExpanded}>
 *     <PromptInputDrawerHeader>
 *       <PromptInputDrawerTrigger expandLabel="…" collapseLabel="…">
 *         <PromptInputDrawerTitle>Zeitraum</PromptInputDrawerTitle>
 *         <PromptInputDrawerSummary>Welcher Zeitraum?</PromptInputDrawerSummary>
 *         <PromptInputDrawerCount>1/3</PromptInputDrawerCount>
 *       </PromptInputDrawerTrigger>
 *       <PromptInputDrawerDismiss label="Skip" onClick={…} />
 *     </PromptInputDrawerHeader>
 *     <PromptInputDrawerContent key={questionId}>
 *       <PromptInputDrawerText id={textId}>Welcher Zeitraum?</PromptInputDrawerText>
 *       <PromptInputChoiceGroup aria-labelledby={textId}>
 *         <PromptInputChoice indicator="radio" checked shortcut="1">
 *           <PromptInputChoiceLabel>2025</PromptInputChoiceLabel>
 *           <PromptInputChoiceDescription>Nur neue Quellen</PromptInputChoiceDescription>
 *         </PromptInputChoice>
 *       </PromptInputChoiceGroup>
 *     </PromptInputDrawerContent>
 *   </PromptInputDrawer>
 *   <PromptInput>…</PromptInput>
 */

export type PromptInputDrawerProps = React.ComponentProps<typeof CollapsiblePrimitive.Root>;

const DrawerOpenContext = React.createContext(true);

/** The tray; `open` is whether its body shows (folded: only the header row). */
function PromptInputDrawer({ open: openProp, defaultOpen = true, onOpenChange, className, ...props }: PromptInputDrawerProps) {
  const [own, setOwn] = React.useState(defaultOpen);
  const open = openProp ?? own;
  const setOpen = React.useCallback((next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  }, [onOpenChange]);
  return (
    <DrawerOpenContext.Provider value={open}>
      {/* The skill menu's tray (`PromptInputTray`), in the flow. */}
      <PromptInputTray asChild className={cn("group/prompt-input-drawer", className)}>
        <CollapsiblePrimitive.Root data-slot="prompt-input-drawer" open={open} onOpenChange={setOpen} {...props} />
      </PromptInputTray>
    </DrawerOpenContext.Provider>
  );
}

/**
 * The header row: the fold toggle across it, the dismiss button at its end.
 * Folded, it keeps its inset below too, clear of the composer's seam shadow.
 */
function PromptInputDrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="prompt-input-drawer-header" className={cn("flex min-w-0 items-center gap-0.5 p-1.5 pb-0 group-data-[state=closed]/prompt-input-drawer:pb-1.5", className)} {...props} />
  );
}

export interface PromptInputDrawerTriggerProps extends React.ComponentProps<"button"> {
  /** The button's tooltip while the body is folded ("Show the question and its options"). */
  expandLabel: string;
  /** Its tooltip while the body shows ("Hide the question and its options"). */
  collapseLabel: string;
}

/** Folds the body; holds the title, the folded summary and the count, then the chevron. */
function PromptInputDrawerTrigger({ expandLabel, collapseLabel, className, children, ...props }: PromptInputDrawerTriggerProps) {
  const open = React.useContext(DrawerOpenContext);
  return (
    <CollapsiblePrimitive.Trigger asChild>
      <button
        type="button"
        data-slot="prompt-input-drawer-trigger"
        title={open ? collapseLabel : expandLabel}
        className={cn(
          "flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-[10px] py-1 ps-2.5 pe-1 text-start text-xs leading-4 outline-none",
          "hover:bg-hover focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset",
          className,
        )}
        {...props}
      >
        <span className="flex min-w-0 flex-1 items-center gap-1.5">{children}</span>
        <ChevronDownIcon
          aria-hidden="true"
          className={cn("size-3.5 shrink-0 text-on-surface-variant transition-transform", !open && "rotate-180")}
        />
      </button>
    </CollapsiblePrimitive.Trigger>
  );
}

/** What is asked about, in a word ("Zeitraum"). Cut to half the row while folded. */
function PromptInputDrawerTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="prompt-input-drawer-title"
      className={cn(
        "min-w-0 font-medium text-on-surface-variant [overflow-wrap:anywhere]",
        "group-data-[state=closed]/prompt-input-drawer:max-w-1/2 group-data-[state=closed]/prompt-input-drawer:truncate",
        className,
      )}
      {...props}
    />
  );
}

/** The question in one line, shown only while the body is folded. */
function PromptInputDrawerSummary({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="prompt-input-drawer-summary"
      className={cn("hidden min-w-0 flex-1 items-center gap-1.5 group-data-[state=closed]/prompt-input-drawer:flex", className)}
      {...props}
    >
      <span aria-hidden="true" className="text-on-surface-variant/50">·</span>
      <span className="min-w-0 flex-1 truncate text-on-surface">{children}</span>
    </span>
  );
}

/** Which of several it is ("1/3"). */
function PromptInputDrawerCount({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="prompt-input-drawer-count"
      className={cn("ms-auto shrink-0 font-medium tabular-nums text-on-surface-variant", className)}
      {...props}
    />
  );
}

export interface PromptInputDrawerDismissProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** The button's accessible name and tooltip ("Skip the question"). */
  label: string;
}

/** Dismisses what the drawer asks without an answer. */
function PromptInputDrawerDismiss({ label, className, ...props }: PromptInputDrawerDismissProps) {
  return (
    <button
      type="button"
      data-slot="prompt-input-drawer-dismiss"
      aria-label={label}
      title={label}
      className={cn(
        "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-on-surface-variant outline-none",
        "hover:bg-hover hover:text-on-surface focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <XIcon aria-hidden="true" className="size-3.5" />
    </button>
  );
}

/**
 * The body under the header: scrolls past `min(24rem, 40dvh)` and fades its
 * last lines while more is below. Give it a `key` per question, so a new one
 * starts at the top.
 */
function PromptInputDrawerContent({ className, children, ...props }: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return (
    <CollapsiblePrimitive.Content data-slot="prompt-input-drawer-content" className={className} {...props}>
      <PromptInputTrayScroll data-slot="prompt-input-drawer-scroll" className="pt-0 [overflow-wrap:anywhere]">{children}</PromptInputTrayScroll>
    </CollapsiblePrimitive.Content>
  );
}

/** The question itself, under the header. */
function PromptInputDrawerText({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="prompt-input-drawer-text" className={cn("px-2.5 pt-0.5 text-on-surface", className)} {...props} />;
}

/** The options of the question; name it with `aria-labelledby` (the question's text). */
function PromptInputChoiceGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" data-slot="prompt-input-choice-group" className={cn("mt-1.5 flex flex-col", className)} {...props} />;
}

export interface PromptInputChoiceProps extends React.ComponentProps<"button"> {
  /** A radio for one of several, a checkbox where several can apply. */
  indicator: "radio" | "checkbox";
  checked: boolean;
  /** The key that picks it ("1", "⌥1"), shown at the end of its first line. */
  shortcut?: React.ReactNode;
}

/**
 * One option: a toggle button (`aria-pressed`), not a radio — arrow keys do
 * not change the answer, so a single choice can act as soon as it is picked.
 */
function PromptInputChoice({ indicator, checked, shortcut, className, children, ...props }: PromptInputChoiceProps) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      data-slot="prompt-input-choice"
      data-checked={checked || undefined}
      className={cn(
        // A row of the tray, as a skill in the menu.
        promptInputTrayRow,
        promptInputTrayRowHover,
        "group/prompt-input-choice items-start",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {/* h-5: the label's line box, so the mark and the key stay on its first line. */}
      <span className="flex h-5 shrink-0 items-center">
        {indicator === "radio" ? <RadioMark checked={checked} /> : <CheckboxMark checked={checked} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</span>
      {shortcut != null && (
        <span className="flex h-5 min-w-7 shrink-0 items-center justify-end">
          <Kbd>{shortcut}</Kbd>
        </span>
      )}
    </button>
  );
}

// An empty mark is a fill, not an outline: the sunken track.
const UNCHECKED_MARK = "bg-track";

function RadioMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-slot="prompt-input-choice-radio"
      className={cn(
        "flex size-4 items-center justify-center rounded-full",
        checked ? "bg-primary" : UNCHECKED_MARK,
      )}
    >
      {checked && <span className="size-1.5 rounded-full bg-on-primary" />}
    </span>
  );
}

function CheckboxMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-slot="prompt-input-choice-checkbox"
      className={cn(
        "flex size-4 items-center justify-center rounded",
        checked ? "bg-primary text-on-primary" : UNCHECKED_MARK,
      )}
    >
      {checked && (
        <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 6.25 5 8.5l4.5-5" />
        </svg>
      )}
    </span>
  );
}

function PromptInputChoiceLabel({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="prompt-input-choice-label" className={cn("text-sm font-medium", className)} {...props} />;
}

function PromptInputChoiceDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="prompt-input-choice-description" className={cn("text-xs text-on-surface-variant", className)} {...props} />;
}

/**
 * Text to compare an option by (a short draft), under its button and in line
 * with its label: outside the button, so it can hold links and a click on it
 * picks nothing.
 */
function PromptInputChoicePreview({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-choice-preview"
      className={cn("ps-[2.125rem] pe-2 pb-1.5 text-xs whitespace-pre-wrap text-on-surface/70", className)}
      {...props}
    />
  );
}

export {
  PromptInputDrawer,
  PromptInputDrawerHeader,
  PromptInputDrawerTrigger,
  PromptInputDrawerTitle,
  PromptInputDrawerSummary,
  PromptInputDrawerCount,
  PromptInputDrawerDismiss,
  PromptInputDrawerContent,
  PromptInputDrawerText,
  PromptInputChoiceGroup,
  PromptInputChoice,
  PromptInputChoiceLabel,
  PromptInputChoiceDescription,
  PromptInputChoicePreview,
};
