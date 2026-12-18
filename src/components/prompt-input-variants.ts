import { cn } from "../lib/utils";
import { cva } from "class-variance-authority";

/**
 * The composer's (`PromptInput`) frame — the ONE place the frame radius and
 * the radius of everything inside it are decided.
 *
 * A capsule while the composer is a single line; once the text has moved
 * above the control bar or an attachment row sits on top, the corners stay at
 * `rounded-2xl` (24px, half a control row) so they keep following the
 * circular controls inside instead of dropping to the card radius (a full
 * pill on a tall box would read as a capsule, not an input). Controls are
 * circles (`promptInputControlShape`).
 */
export const promptInputFrameVariants = cva(
  [
    // The edge of a raised surface (`--color-surface-edge`), not a field's;
    // over a PromptInputTray (the menu or the drawer, then the composer) it
    // casts the seam's shadow.
    "[[data-prompt-input-tray]~*_&]:shadow-seam",
    "group/prompt-input flex-wrap overflow-hidden border-surface-edge bg-surface-container-lowest rounded-full has-[>textarea[data-multiline]]:rounded-2xl has-[>[data-slot=prompt-input-attachments]]:rounded-2xl",
    // The drop zone (PromptInput `data-dragging`): armed — a dashed primary
    // border, as an idle FileDropzone; over — plus the focus ring.
    "data-[dragging]:border-dashed data-[dragging]:border-primary",
    "data-[dragging=over]:ring-2 data-[dragging=over]:ring-focus-ring",
  ],
);

/**
 * Radius of a control inside the composer: a circle. Applied by
 * `InputGroupButton` (hence every PromptInputButton / Submit / ActionMenu
 * trigger) and the attachment chip.
 */
export const promptInputControlShape = "rounded-full";


/* The tray behind the composer (`PromptInputTray`): its headings and rows. */

/** A small heading in the tray (a menu group, the drawer's title): text 1rem from the edge. */
export const promptInputTrayHeading = "px-2.5 text-xs leading-4 font-medium text-on-surface-variant";

/**
 * A row in the tray — a menu option, a choice: its shape, inset and the
 * highlight (`data-highlighted`). Content starts 1rem from the tray's edge, as
 * the headings. The menu moves its highlight with the pointer itself; a choice
 * adds `promptInputTrayRowHover` (a :hover fill in the menu would light a
 * second row once the keys move on).
 */
export const promptInputTrayRow = cn(
  "flex w-full cursor-pointer select-none gap-2.5 rounded-[10px] px-2.5 py-1.5 text-start outline-none transition-colors",
  "data-[highlighted]:bg-hover",
  // Dimmed unless it is the highlighted option or a picked choice.
  "text-on-surface/75 data-[highlighted]:text-on-surface data-[checked]:text-on-surface",
  "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset",
);

/** The pointer's fill on a tray row that has no highlight of its own (a choice): the highlight's. */
export const promptInputTrayRowHover = "hover:bg-hover";
