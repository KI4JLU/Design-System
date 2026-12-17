import { cva } from "class-variance-authority";

/**
 * Status vocabulary of an alert — the same set `Toast` speaks: what a message
 * reports, never a brand accent (so no primary/secondary like `Badge`).
 */
export type AlertTone = "neutral" | "info" | "success" | "warning" | "error";

/**
 * `box` (default): a rounded block in the page flow, left-aligned.
 *
 * `banner`: app chrome across the full width of the frame for `AppShell`'s
 * `notice` slot — the outage / maintenance message. A **solid** fill in the
 * tone's main colour (the most prominent message the app has), no radius, a
 * slim centred row; title · text · action flow inline and wrap.
 *
 * `pill`: a small floating message for `AppShell`'s `status` slot — reduced
 * operation („Hohe Auslastung"). The tone's container fill with a tinted
 * border and the overlay shadow, as wide as its text; title · text inline.
 *
 * `toast`: a floating card for `AppShell`'s `status` slot at
 * `statusPosition="bottom-end"` / `"top-end"` — a standing message that looks
 * like a toast (`Toaster`) but stays until it is closed. The container fill
 * and the overlay shadow with no visible frame, like every toast, and the
 * box's flow: title over text, actions on their own row, as wide as the slot.
 *
 * `row`: a `box` on one line — the message at the start, an action at its end.
 *
 * `strip` (0.136.0): the `row` as a band across the top of a card (or a
 * panel), edge to edge — no radius, no side frame, a rule below in a tint of
 * the tone — with the card's side inset (24px) and a slim 8px top and bottom:
 * 57px for two lines of text (the text sets the height). One line is 37px, and
 * an action makes it taller: a `Button variant="ghost-primary" size="control"`
 * (14px, a fill on hover, the 44px target; 36px with the action's negative
 * margin) a one-line strip 53px, two lines stay 57px. For a notice about everything the card
 * shows („Beispielinhalt. … · Audio hinzufügen"). Put it first in the card: its
 * top corners take the card's radius (`rounded-t-[inherit]`, as `CardBand`), so
 * the fill stays inside them without `overflow-hidden` on the card. The message
 * is one `AlertDescription` (a lead-in as `<strong>` inside it): a separate
 * `AlertTitle` would be a column of its own beside the text.
 */
export type AlertLayout = "box" | "banner" | "pill" | "toast" | "row" | "strip";

/**
 * Alert surface (cva); `alertToneSurfaces` is shared with `Toast`, so an
 * inline message and a toast in the same tone look the same. Each tone is its `*-container` / `on-*-container` pair
 * (the fills `Badge`'s `filled` appearance uses), so text and icon keep their
 * contrast in both themes; `neutral` takes Badge's neutral fill with full
 * `on-surface` text, since an alert carries sentences, not a two-word label.
 *
 * Box radius (`--ui-radius-box`), like every other multi-line surface.
 *
 * The 1px border is transparent on purpose: invisible normally, it becomes the
 * frame in forced-colours mode, where backgrounds are dropped.
 */
export const alertToneSurfaces: Record<AlertTone, string> = {
  neutral: "bg-surface-container-high text-on-surface",
  info: "bg-info-container text-on-info-container",
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
};

export const alertVariants = cva(
  // One side inset for every layout (16px); a strip widens it to the card's 24px through the
  // variable, so even the bare helper emits a single padding class, also with `layout: null`.
  "flex gap-3 border border-transparent px-[var(--alert-inset,1rem)] font-body-base text-sm",
  {
    variants: {
      tone: alertToneSurfaces,
      layout: {
        box: "w-full items-start rounded-[var(--ui-radius-box)] py-3 text-left",
        // Slim (36–40px for one line), edge to edge, the message centred.
        // The transparent bottom border stays: it is the rule under the
        // banner in forced-colours mode, where the fill is dropped.
        banner:
          "relative w-full items-center justify-center gap-2 rounded-none border-x-0 border-t-0 py-2 text-center",
        pill: "w-fit max-w-full items-center gap-2 rounded-[var(--ui-radius-box)] py-2 text-left shadow-overlay",
        toast: "w-full items-start rounded-[var(--ui-radius-box)] py-3 text-left shadow-overlay",
        row: "w-full items-center rounded-[var(--ui-radius-box)] py-2.5 text-left",
        strip: "w-full shrink-0 items-center rounded-t-[inherit] rounded-b-none border-x-0 border-t-0 py-2 text-left [--alert-inset:1.5rem]",
      },
    },
    compoundVariants: [
      // Banner: the tone's solid colour instead of its container.
      { layout: "banner", tone: "neutral", class: "bg-inverse-surface text-inverse-on-surface" },
      { layout: "banner", tone: "info", class: "bg-info text-on-info" },
      { layout: "banner", tone: "success", class: "bg-success text-on-success" },
      { layout: "banner", tone: "warning", class: "bg-warning text-on-warning" },
      { layout: "banner", tone: "error", class: "bg-error text-on-error" },
      // Pill: the container fill, framed by a tint of the tone.
      { layout: "pill", tone: "neutral", class: "border-outline-variant" },
      { layout: "pill", tone: "info", class: "border-info/40" },
      { layout: "pill", tone: "success", class: "border-success/40" },
      { layout: "pill", tone: "warning", class: "border-warning/40" },
      { layout: "pill", tone: "error", class: "border-error/40" },
      // Strip: the rule below in a tint of the tone, as the pill's frame.
      { layout: "strip", tone: "neutral", class: "border-b-outline-variant" },
      { layout: "strip", tone: "info", class: "border-b-info/40" },
      { layout: "strip", tone: "success", class: "border-b-success/40" },
      { layout: "strip", tone: "warning", class: "border-b-warning/40" },
      { layout: "strip", tone: "error", class: "border-b-error/40" },
    ],
    defaultVariants: {
      tone: "neutral",
      layout: "box",
    },
  },
);
