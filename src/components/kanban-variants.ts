import { cva } from "class-variance-authority";

/**
 * `KanbanBoard`'s surface, set on the root (`Kanban background`, a DS addition to the imported
 * ReUI `kanban`, owner decision 2026-12-22). `dots` (default): the board is a canvas — a quiet container tone with a dot grid,
 * as in a node editor (React Flow), rounded and inset by 16px, a step darker than the columns
 * (cards) that stand on it, so they stand out flat.
 * The dots are the outline colour at 45 %, every 20px, decoration only. `none`: upstream's bare
 * grid, for a board inside a surface of its own.
 */
/**
 * The columns on a dotted board: half-way between the card and the page (about #1e1e1e dark, still
 * a step above the canvas; near white light). On the board's columns and on the dragged copy in
 * `KanbanOverlay`, which is portalled out of the board.
 */
export const kanbanColumnSurface =
  "*:data-[slot=kanban-column]:bg-[color-mix(in_oklab,var(--color-surface-container-lowest),var(--color-surface)_50%)]";

/**
 * The dotted canvas: the page's surface (`surface`: #161616 dark, as on Atlas's topic page),
 * rounded and inset by 16px, the outline colour at 45 % in a dot every 20px, decoration only.
 * Shared by `KanbanBoard` and `Pipeline`, whose cards stand on it flat, without a shadow.
 */
export const dotCanvas =
  "rounded-xl bg-surface p-4 bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-outline)_45%,transparent)_1px,transparent_1.5px)] bg-size-[20px_20px]";

export const kanbanBoardVariants = cva("", {
  variants: {
    background: {
      dots: `${dotCanvas} ${kanbanColumnSurface}`,
      none: "",
    },
  },
  defaultVariants: { background: "dots" },
});
