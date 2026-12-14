/**
 * The state of a side-panel row's own work (a chat answer), shown in place of
 * its icon — the icon only shows on a row with nothing to report:
 * - `running`: work in progress, a dot in the text colour, pulsing (still for reduced motion);
 * - `attention`: waiting for the user (an agent asks a question or an approval), a question mark;
 * - `failed`: the work failed, an alert mark in the error colour;
 * - `unread`: finished, not seen yet, a dot in the accent colour;
 * - `draft`: the user left text unsent in it, a pencil in the caution orange.
 *   The weakest state: the app shows it only when nothing else is to report.
 */
export type SidebarItemStatus = "running" | "attention" | "failed" | "unread" | "draft";

/** The default text of each status (the DS's German defaults), used when no label is given. */
export const sidebarStatusLabel: Record<SidebarItemStatus, string> = {
  running: "Wird bearbeitet",
  attention: "Wartet auf deine Antwort",
  failed: "Fehlgeschlagen",
  unread: "Neu",
  draft: "Entwurf nicht gesendet",
};
