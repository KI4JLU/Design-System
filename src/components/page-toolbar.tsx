import * as React from "react";
import { cn } from "../lib/utils";

export interface PageToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Start side: what narrows the page, usually one `FilterChips` strip. Narrow: the top row. */
  filters?: React.ReactNode;
  /** Between the two: a name search (`InputGroup`). Wide: after the chips; narrow: its own full-width line. */
  search?: React.ReactNode;
  /** End side, in reading order: toggles first, the primary action last. Narrow: one line under the filters. */
  actions?: React.ReactNode;
}

/**
 * The row under a page's `PageHeader`: what narrows the page at the start
 * (`filters` — a `FilterChips` strip), the page's toggles and actions at the
 * end (`actions` — „Alle / Ungelesen", „Karten / Liste", „Alle als gelesen
 * markieren", a settings icon, the primary action „Neues Thema").
 *
 * **The rule it carries:** a page header holds the title and its description,
 * nothing else. Every page's controls sit in this row, so all pages put them
 * in the same place: the header never has to share its width with buttons,
 * and a long title never runs under them on a narrow screen. See
 * `docs/COMPONENT_GUIDELINES.md` → „Page header and toolbar".
 *
 * **Order.** `filters` is what narrows the page — usually one `FilterChips`
 * strip; it takes the rest of the row and scrolls. `actions` holds everything
 * else, toggles included („Alle / Ungelesen", „Karten / Liste"), in reading
 * order: toggles first, the primary action last. The DOM order is the visual
 * order at every width, so Tab never jumps between rows.
 *
 * **By the row's own width** (a container query: the shell's columns count
 * too). From 42rem: one line, the actions at the end. Narrower: two rows, never
 * three — the filters alone on top, the actions on one line under them (a
 * leading `SegmentedControl` at the start, the rest at the end), and a
 * `SegmentedControl` whose options have icons shows only the icons there (the
 * labels stay their names). The actions should fit one narrow line: prefer
 * icon actions (`IconAction`) besides the primary one. If they cannot (long
 * labels, text zoom), the line wraps rather than clipping a control.
 *
 * **A search field** (`search` — an `InputGroup` that narrows the list by
 * name) changes the rows: the chips always take the top row alone (beside a
 * search field and the actions they would be squeezed to two chips). Wide,
 * the search field starts the second row (12rem to 20rem; the actions wrap below it rather than squeeze it) and the actions end
 * it; narrow, the search field is a full line of its own and the actions the
 * line under it — the one case with three rows, because a search field beside
 * the actions is too short to type into.
 *
 * Renders nothing without `filters`, `search` and `actions`.
 */
const PageToolbar = React.forwardRef<HTMLDivElement, PageToolbarProps>(
  ({ className, filters, search, actions, ...props }, ref) => {
    if (!filters && !search && !actions) return null;
    return (
      // `w-full`: a query container takes no width from its content, so in a
      // flex row it would otherwise collapse.
      <div ref={ref} data-slot="page-toolbar" className={cn("@container/page-toolbar w-full", className)} {...props}>
        <div className="flex flex-wrap items-center gap-stack-md">
          {filters && (
            <div
              data-slot="page-toolbar-filters"
              // Wide, the strip yields space before the actions wrap: it
              // scrolls, they do not. With a search field it keeps its row.
              className={cn(
                "min-w-0 basis-full",
                !search && "@2xl/page-toolbar:min-w-40 @2xl/page-toolbar:flex-1 @2xl/page-toolbar:basis-0",
              )}
            >
              {filters}
            </div>
          )}
          {search && (
            <div
              data-slot="page-toolbar-search"
              // Narrow: a full line of its own. Wide: the rest of the second row
              // beside the actions, 12rem to 20rem; below 12rem the actions
              // wrap rather than squeezing the field. The field fills the slot.
              className="min-w-0 basis-full *:w-full @2xl/page-toolbar:min-w-48 @2xl/page-toolbar:max-w-80 @2xl/page-toolbar:flex-1 @2xl/page-toolbar:basis-0"
            >
              {search}
            </div>
          )}
          {actions && (
            <div
              data-slot="page-toolbar-actions"
              className={cn(
                // One line under the filters; it wraps only when its controls
                // cannot fit at all (long labels, text zoom). A leading toggle
                // (`SegmentedControl`) sits at the start, the rest at the end.
                "flex min-w-0 basis-full flex-wrap items-center justify-end gap-stack-md *:max-w-full *:shrink-0 *:first:data-[slot=segmented-control]:me-auto",
                "[&_[data-slot=segmented-control-label]]:sr-only [&_button:has(>[data-slot=segmented-control-label])]:px-2",
                "@2xl/page-toolbar:ms-auto @2xl/page-toolbar:max-w-full @2xl/page-toolbar:basis-auto @2xl/page-toolbar:*:first:data-[slot=segmented-control]:me-0",
                "@2xl/page-toolbar:[&_[data-slot=segmented-control-label]]:not-sr-only @2xl/page-toolbar:[&_button:has(>[data-slot=segmented-control-label])]:px-3",
              )}
            >
              {actions}
            </div>
          )}
        </div>
      </div>
    );
  },
);
PageToolbar.displayName = "PageToolbar";

export { PageToolbar };
