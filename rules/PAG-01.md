---
id: PAG-01
title: Page header and toolbar
status: accepted
rule: "`PageHeader` holds the page's title and description only; the page's filters, search and actions go into one `PageToolbar` row directly under it."
why: With actions beside the title every page put its controls somewhere else, and on a narrow screen a long title ran under the buttons.
enforcement: lint
lint: design-system/no-page-header-actions
severity: off
enforcementNote: The lint rule flags `<PageHeader actions>` (deprecated since 0.107.0); so does `design-system/no-deprecated`, which is why this one is off in `configs.recommended`. A hand-built toolbar row (part 4) is review-only.
decided: 2026-12-01
decidedIn: "#185"
---

Every page outside the chat — a list, an overview, an inbox, a settings
page — builds its top the same way:

1. **`PageHeader` holds the title and its description. Nothing else.** No
   buttons, no menus, no filters beside the title. `PageHeader`'s `actions`
   prop is deprecated since 0.107.0 and stays only for existing call sites;
   `design-system/no-deprecated` flags it in an app (`no-page-header-actions`
   too; it stays out of `configs.recommended` so it is not reported twice).
   (`TableLayout`, `SectionedGridLayout` and `DashboardLayout` still pass
   their `actions` to it; they get a toolbar slot before those are deprecated.)
2. **Directly under it, one `PageToolbar` row**: the `FilterChips` strip at
   the start (`filters`), everything else at the end (`actions`, in reading
   order: toggles like „Alle / Ungelesen" or „Karten / Liste" first, icon
   actions, the primary action last). A name search (`InputGroup`) goes into
   `search`, between the two. The DOM order is the visual order.
   `GridLayout` renders this row for its `filters` / `toolbarActions`.
3. **Two rows at most.** Below 42rem of the row's own width the chips take
   the top row and the actions one line under it — the first (a toggle) at
   the start, the rest at the end; an icon + label `SegmentedControl` shows
   its icons only there. The actions must fit that line, so besides the
   primary action use icon actions (`IconAction`). **With a `search` field**
   the chips always keep the top row; wide, the search field starts the
   second row and the actions end it; narrow, the search field is a line of
   its own and the actions the line under it (three rows — a search field
   beside the actions is too short to type into).
4. **No hand-built toolbar rows** (`flex justify-between` around filters and
   buttons) in an app: the row and its wrapping are the DS's.

Why: with actions beside the title, every page put its controls somewhere
else, and on a narrow screen a long title ran under the buttons
(JustRAG's „Benachrichtigungen", 2026-12-01), and a page with a search
field that built its own row pushed the view switch out of the viewport
(JustRAG's „Dateien", 2026-12-08). One row under the header gives
the title the full width and the controls one place on every page.
