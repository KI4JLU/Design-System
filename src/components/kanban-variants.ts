import { cva } from "class-variance-authority";

/**
 * `KanbanBoard`'s surface (a DS addition to the imported ReUI `kanban`, owner decision
 * 2026-12-22). `dots` (default): the board is a canvas — the quiet container tone with a dot grid,
 * as in a node editor (React Flow), rounded and inset by 16px, so the columns (cards) stand on it.
 * The dots are the outline colour at 45 %, every 20px, decoration only. `none`: upstream's bare
 * grid, for a board inside a surface of its own.
 */
export const kanbanBoardVariants = cva("", {
  variants: {
    background: {
      dots: [
        "rounded-xl bg-surface-container-low p-4",
        "bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-outline)_45%,transparent)_1px,transparent_1.5px)] bg-size-[20px_20px]",
      ].join(" "),
      none: "",
    },
  },
  defaultVariants: { background: "dots" },
});
