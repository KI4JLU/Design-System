import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { keepOpenOnToast } from "../lib/toast-outside";
import { useScrollFade } from "../lib/use-scroll-fade";
import { cn } from "../lib/utils";
import { buttonVariants } from "./button-variants";
import { dialogContentVariants, dialogFooterVariants } from "./dialog-variants";
import { IconAction } from "./icon-action";
import { KbdHints, type KbdHint } from "./kbd";
import type { VariantProps } from "class-variance-authority";

/**
 * Accessible modal dialog built on Radix. Provides focus trap, Escape-to-close,
 * scroll lock, and correct ARIA roles out of the box — the plan's a11y bar for
 * dialogs. Colors reference semantic tokens only.
 *
 * The one look: a 24px inset on every side (2.5rem in a `size="reading"`
 * dialog), the box radius (16px), a 17px
 * semibold title whose line sits on the centre of the close button — a 36px
 * ghost icon button in the top-right corner, the same control as every other
 * icon button. Actions go in `DialogFooter`; actions on what the dialog shows
 * may go in a `DialogToolbar` under the header instead (rule DLG-01).
 *
 * Optional parts: `DialogEyebrow` puts a status badge on the close button's
 * line, top left — or the title with a `DialogPager`; `DialogFooter layout="fill"` gives a dialog's two actions
 * equal halves. The box is its own stacking context (`isolate`), so a
 * decorative layer inside it (`absolute inset-0 -z-10`, e.g. a colour glow)
 * stays behind the content and inside the box.
 */
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-scrim/50 backdrop-blur-sm", className)}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {
  /** Accessible name of the built-in close ("X") button. Default "Schließen". */
  closeLabel?: string;
  /**
   * Render the built-in close ("X") button. Default `true`, `false` for
   * `size="palette"`. `false` only for
   * a dialog that is one field and its results — a command palette — where
   * Escape and a click outside are the way out and a button would sit on the
   * field. A dialog with content to read keeps its button.
   */
  showClose?: boolean;
}

/**
 * `size="palette"`: a dialog that is one field and its results (a command or
 * search palette, `Combobox size="palette"`). The box paints nothing — the
 * field and its panel are the surface — and is placed like T3 Code's palette:
 * 44rem wide at most with 1rem gutters, its top at 25% of the viewport, moved
 * up on a short window so a full 26.25rem palette still ends 10% above the
 * bottom, never above 10% (from `sm`; below it 4%, at least 1rem). The
 * combobox panel caps the palette at 26.25rem and at the room left above that
 * bottom gutter; its list is the part that shrinks.
 */
const paletteClassName =
  "top-[max(1rem,4dvh)] sm:top-[max(min(25dvh,calc(90dvh-26.25rem)),10dvh)] block w-[calc(100vw-2rem)] max-w-[44rem] translate-y-0 rounded-none border-0 bg-transparent p-0 shadow-none";

const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, closeLabel = "Schließen", showClose, size, scrollable, onInteractOutside, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      data-size={size ?? "md"}
      onInteractOutside={keepOpenOnToast(onInteractOutside)}
      className={cn(
        "group/dialog fixed left-1/2 top-1/2 z-50 isolate grid w-full -translate-x-1/2 -translate-y-1/2 gap-4 [--dialog-inset:1.5rem]",
        dialogContentVariants({ size, scrollable }),
        "rounded-[var(--ui-radius-box)] border border-surface-edge bg-surface-container-lowest p-[var(--dialog-inset)] text-on-surface shadow-modal",
        "focus:outline-none",
        // The close button's geometry as custom properties, so content can
        // align with it: `--dialog-close-inset` (its distance from the top and
        // right edge) and `--dialog-close-size`. A toolbar ends its last
        // control at `pr-[var(--dialog-close-inset)]` — the close button's
        // right edge — and a header row keeps `--dialog-close-reserve` (inset
        // + size) clear for it. Changing the button changes them with it.
        // `--dialog-inset` is the inset on every side (1.5rem; `size="reading"`
        // widens it); the close button keeps its 6px offset from it in both
        // directions (18px at the default inset), so it stays on the title's
        // line and over the content's right edge.
        "[--dialog-close-inset:calc(var(--dialog-inset)_-_1.5rem_+_18px)] [--dialog-close-size:2.25rem] [--dialog-close-reserve:calc(var(--dialog-close-inset)_+_var(--dialog-close-size))]",
        size === "palette" && paletteClassName,
        className,
      )}
      {...props}
    >
      {children}
      {/* 36px, its centre half the title's 24px line below the inset — on the title's line. */}
      {(showClose ?? size !== "palette") && <DialogPrimitive.Close
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "absolute top-[var(--dialog-close-inset)] right-[var(--dialog-close-inset)] size-[var(--dialog-close-size)] p-0 text-on-surface-variant [&_svg]:size-5",
        )}
        aria-label={closeLabel}
      >
        <X aria-hidden="true" />
      </DialogPrimitive.Close>}
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-1.5 text-center sm:text-left", className)}
      {...props}
    />
  );
}

/**
 * A label on the close button's line, top left — a status `Badge` naming what
 * the dialog is about ("Einladung", "Link zurückgezogen"). Goes first in the
 * content; it keeps the close button's corner clear, and its line is the
 * button's (24px, centred on it), so badge and close sit on one axis. A
 * `DialogTitle` in it drops the room it keeps for the close button (the eyebrow
 * keeps it), so a `DialogPager` can follow it on that line.
 */
function DialogEyebrow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-eyebrow"
      className={cn(
        "flex min-h-6 items-center gap-2 pr-[calc(var(--dialog-close-reserve)_-_var(--dialog-inset))] [&>[data-slot=dialog-title]]:pr-0",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogPagerProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Where the shown item is, e.g. "3 von 12". */
  position: React.ReactNode;
  /** Names of the two buttons. */
  previousLabel: string;
  nextLabel: string;
  /** Leave out at the first / last item: the button is then disabled. */
  onPrevious?: () => void;
  onNext?: () => void;
}

/**
 * Previous / next through a series in one dialog (release notes, search
 * results), with the position between the buttons. Goes in a `DialogEyebrow`
 * after the `DialogTitle`, so title, pager and close button share one line;
 * it ends one gap before the close button.
 */
function DialogPager({ className, position, previousLabel, nextLabel, onPrevious, onNext, ...props }: DialogPagerProps) {
  return (
    <div
      data-slot="dialog-pager"
      // -my-1: the 32px buttons stay inside the eyebrow's 24px line.
      className={cn("-my-1 ms-auto me-1 flex items-center gap-1", className)}
      {...props}
    >
      <IconAction size="icon-sm" label={previousLabel} disabled={!onPrevious} onClick={onPrevious}>
        <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
      </IconAction>
      <span className="text-label-sm tabular-nums text-on-surface-variant">{position}</span>
      <IconAction size="icon-sm" label={nextLabel} disabled={!onNext} onClick={onNext}>
        <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
      </IconAction>
    </div>
  );
}

/**
 * The part of a `scrollable="body"` dialog that scrolls, between the header and the footer, which
 * stay in view. Put it after the header, with the `DialogFooter` after it — directly in the
 * content, or in a view (a `form`) that is a `flex min-h-0 flex-col`. In a `size="reading"`
 * dialog the text starts a step (`stack-md`) further below the header, as a section below a page header. It is a keyboard stop (`tabIndex=0`) and keeps at least 6rem; on a
 * screen too short for that the whole dialog scrolls. Its scrollbar sits at the dialog's edge, and the room it takes
 * from the inset (`--dialog-inset`) keeps focus rings from being cut off. Content that scrolls
 * under the header or above the footer fades out at that edge (`useScrollFade`), as in `SettingsDialog`,
 * instead of being cut off hard.
 */
function DialogBody({ className, ref, ...props }: React.ComponentProps<"div">) {
  const inner = React.useRef<HTMLDivElement>(null);
  useScrollFade(inner);
  const setRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      inner.current = el;
      if (typeof ref === "function") return ref(el);
      if (ref) ref.current = el;
    },
    [ref],
  );
  return (
    <div
      ref={setRef}
      data-slot="dialog-body"
      // Focusable, so the keyboard scrolls it (arrows, Page Down) when it holds only text.
      tabIndex={0}
      className={cn(
        "-mx-[var(--dialog-inset)] min-h-24 flex-1 overflow-y-auto px-[var(--dialog-inset)] py-1 group-data-[size=reading]/dialog:pt-stack-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogFooterProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof dialogFooterVariants> {}

export interface DialogToolbarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Start: what can be done with the thing the dialog shows ("Sync now"), as buttons with a label. */
  actions?: React.ReactNode;
  /** Facts about it ("Last synced …", "Next …"), one per child; a hairline separates them, and they wrap among themselves. */
  children?: React.ReactNode;
  /** End: icon actions (rename) and the window's own controls (enlarge); the last one ends under the close button. */
  iconActions?: React.ReactNode;
}

/**
 * The row under a dialog's header that acts on what the dialog shows — a
 * synced source, a document, a record: „Synchronisieren" at the start, facts
 * about it in the middle, icon actions at the end. A dialog that only shows
 * something has nothing to confirm or cancel, so these are not footer
 * actions; they belong to the object, like a page's `PageToolbar`.
 *
 * **The rule it carries:** a dialog's actions go in its `DialogFooter`, or —
 * when they act on what the dialog shows — in this toolbar, never in the
 * header (rule DLG-01, `rules/DLG-01.md`). It goes right after the
 * `DialogHeader` (or in `PreviewHeaderBand`'s `toolbar`), spans the dialog's
 * full width between two hairlines, and its last icon action ends on the
 * close button's right edge (`--dialog-close-inset`).
 *
 * Renders nothing without `actions`, `children` and `iconActions`.
 */
function DialogToolbar({ className, actions, children, iconActions, ...props }: DialogToolbarProps) {
  const facts = React.Children.toArray(children);
  if (!actions && facts.length === 0 && !iconActions) return null;
  // Every item but the first of a line has a hairline in the middle of the
  // 24px gap before it. The row is shifted left by one gap and clipped, so
  // the hairline of an item that starts a line falls outside and is not seen;
  // the clip keeps 4px around the items for their focus rings.
  const item = cn(
    "relative ml-6",
    "before:absolute before:top-1/2 before:-left-3 before:h-5 before:w-px before:-translate-y-1/2 before:bg-outline-variant",
  );
  return (
    <div
      data-slot="dialog-toolbar"
      className={cn(
        "-mx-[var(--dialog-inset)] flex min-h-12 items-center gap-x-3 border-y border-outline-variant py-1.5 pr-[var(--dialog-close-inset)] pl-[var(--dialog-inset)] text-sm",
        className,
      )}
      {...props}
    >
      {/* The facts wrap among themselves; the icon actions keep the right edge. */}
      <div className="-m-1 min-w-0 flex-1 overflow-hidden p-1">
        <div data-slot="dialog-toolbar-main" className="-ml-6 flex flex-wrap items-center">
          {actions && <div data-slot="dialog-toolbar-actions" className={cn(item, "flex max-w-full min-w-0 flex-wrap items-center gap-2")}>{actions}</div>}
          {facts.map((fact, i) => (
            <span key={i} data-slot="dialog-toolbar-fact" className={cn(item, "py-1 text-on-surface-variant")}>{fact}</span>
          ))}
        </div>
      </div>
      {iconActions && <div data-slot="dialog-toolbar-icon-actions" className="flex shrink-0 items-center gap-1">{iconActions}</div>}
    </div>
  );
}

/**
 * The dialog's actions: Abbrechen (`outline`) first, the primary action last;
 * a confirm step that deletes uses `variant="destructive"`.
 * `layout="end"` (default): right-aligned, at their own
 * width. `layout="fill"`: two actions as equal halves of the row, the primary
 * one last (right); a single action takes the right half. On narrow screens
 * both stack, the primary on top.
 */
function DialogFooter({ className, layout = "end", ...props }: DialogFooterProps) {
  return (
    <div
      data-slot="dialog-footer"
      data-layout={layout}
      className={cn(dialogFooterVariants({ layout }), className)}
      {...props}
    />
  );
}

/**
 * The dialog's accessible name — always there. Where the design has no visible
 * title, hide it with `sr-only`; without one Radix warns and screen readers
 * announce an unnamed dialog.
 */
const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    data-slot="dialog-title"
    className={cn(
      "m-0 pr-10 text-[17px] leading-6 font-semibold text-on-surface",
      // A reading dialog is titled like a page (headline-md), on the same 24px line.
      "group-data-[size=reading]/dialog:font-headline-md group-data-[size=reading]/dialog:text-headline-md-mobile group-data-[size=reading]/dialog:leading-6 md:group-data-[size=reading]/dialog:text-headline-md",
      className,
    )}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("m-0 text-sm text-on-surface-variant", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export interface DialogPaletteHintsProps extends Omit<React.ComponentProps<"div">, "children"> {
  hints: KbdHint[];
}

/**
 * Key hints under a `size="palette"` dialog's field when the field is not a
 * combobox (a second mode, e.g. a chat composer the palette switches to):
 * end-aligned on the 24px edge a `ComboboxFooter`'s hints use, 12px under
 * the field. Decorative, as `KbdHints`.
 */
function DialogPaletteHints({ className, ...props }: DialogPaletteHintsProps) {
  return (
    <div data-slot="dialog-palette-hints" className={cn("@container mt-3 px-6 text-xs text-on-surface-variant", className)}>
      <KbdHints {...props} />
    </div>
  );
}

export {
  Dialog,
  DialogPaletteHints,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogEyebrow,
  DialogPager,
  DialogBody,
  DialogToolbar,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
