import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { keepOpenOnToast } from "../lib/toast-outside";
import { cn } from "../lib/utils";
import { buttonVariants } from "./button-variants";
import { dialogContentVariants, dialogFooterVariants } from "./dialog-variants";
import type { VariantProps } from "class-variance-authority";

/**
 * Accessible modal dialog built on Radix. Provides focus trap, Escape-to-close,
 * scroll lock, and correct ARIA roles out of the box — the plan's a11y bar for
 * dialogs. Colors reference semantic tokens only.
 *
 * The one look: a 24px inset on every side, the box radius (16px), a 17px
 * semibold title whose line sits on the centre of the close button — a 36px
 * ghost icon button in the top-right corner, the same control as every other
 * icon button. Actions go in `DialogFooter`.
 *
 * Optional parts: `DialogEyebrow` puts a status badge on the close button's
 * line, top left; `DialogFooter layout="fill"` gives a dialog's two actions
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
   * Render the built-in close ("X") button. Default `true`. `false` only for
   * a dialog that is one field and its results — a command palette — where
   * Escape and a click outside are the way out and a button would sit on the
   * field. A dialog with content to read keeps its button.
   */
  showClose?: boolean;
}

const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, closeLabel = "Schließen", showClose = true, size, scrollable, onInteractOutside, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      onInteractOutside={keepOpenOnToast(onInteractOutside)}
      className={cn(
        "fixed left-1/2 top-1/2 z-50 isolate grid w-full -translate-x-1/2 -translate-y-1/2 gap-4",
        dialogContentVariants({ size, scrollable }),
        "rounded-[var(--ui-radius-box)] border border-outline-variant bg-surface-container-lowest p-6 text-on-surface shadow-modal",
        "focus:outline-none",
        // The close button's geometry as custom properties, so content can
        // align with it: `--dialog-close-inset` (its distance from the top and
        // right edge) and `--dialog-close-size`. A toolbar ends its last
        // control at `pr-[var(--dialog-close-inset)]` — the close button's
        // right edge — and a header row keeps `--dialog-close-reserve` (inset
        // + size) clear for it. Changing the button changes them with it.
        "[--dialog-close-inset:18px] [--dialog-close-size:2.25rem] [--dialog-close-reserve:calc(var(--dialog-close-inset)_+_var(--dialog-close-size))]",
        className,
      )}
      {...props}
    >
      {children}
      {/* 36px, its centre 36px from the top — on the title's line (24px inset + half its 24px line). */}
      {showClose && <DialogPrimitive.Close
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "absolute top-[var(--dialog-close-inset)] right-[var(--dialog-close-inset)] size-[var(--dialog-close-size)] p-0 text-on-surface-variant active:scale-100 [&_svg]:size-5",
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
 * button's (24px, centred on it), so badge and close sit on one axis.
 */
function DialogEyebrow({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-eyebrow"
      className={cn(
        "flex min-h-6 items-center gap-2 pr-[calc(var(--dialog-close-reserve)_-_1.5rem)]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The part of a `scrollable="body"` dialog that scrolls, between the header and the footer, which
 * stay in view. Put it in the view that fills the content's second row (`flex min-h-0 flex-col`),
 * with the `DialogFooter` after it. It is a keyboard stop (`tabIndex=0`) and keeps at least 6rem; on a
 * screen too short for that the whole dialog scrolls. Its scrollbar sits at the dialog's edge, and the room it takes
 * from the inset (`-mx-6 px-6`) keeps focus rings from being cut off.
 */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      // Focusable, so the keyboard scrolls it (arrows, Page Down) when it holds only text.
      tabIndex={0}
      className={cn(
        "-mx-6 min-h-24 flex-1 overflow-y-auto px-6 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
        className,
      )}
      {...props}
    />
  );
}

export interface DialogFooterProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof dialogFooterVariants> {}

/**
 * The dialog's actions. `layout="end"` (default): right-aligned, at their own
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

const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "m-0 pr-10 text-[17px] leading-6 font-semibold text-on-surface",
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

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogEyebrow,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
