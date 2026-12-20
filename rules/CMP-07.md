---
id: CMP-07
title: Design system first
status: accepted
rule: A consumer builds UI only from design-system parts; before writing UI it looks for the
  part, and a missing component, look or layout is built in the design system first — never
  hand-built or positioned and sized from outside in the app.
why: An app-side copy of a DS part (a styled status line, a `<mark>`, a key-hint row, a
  two-line label) and geometry set on DS parts from outside (offsets, translates, fixed sizes)
  drift from the DS with every change to it, and the next view copies them again. JustRAG's
  search palette carried all of these until they were moved into the DS (`ComboboxStatus`,
  `ComboboxItemLabel`, `KbdHints`, `DialogContent size="palette"`).
enforcement: lint
lint: design-system/no-geometry-on-ds-parts
severity: warn
enforcementNote: The lint rule flags positioning and sizing classes in the `className` of any
  design-system part — `absolute`/`fixed`/`sticky`, offsets (`top-*`, `inset-*`, `start-*`, …),
  `translate-*`, `size-*` and fixed heights. Widths and margins stay layout (CMP-02), page widths
  are LAY-02; a `Skeleton` takes its content's size from the call site. A hand-built lookalike is ordinary markup and stays review-only. A genuine
  exception carries an `eslint-disable` with the reason.
decided: 2026-12-20
decidedIn: "KI4JLU/JustRAG#401"
---

Look first: the package's exports and Storybook. Nothing fits? Add the part, variant or slot to
the design system (CMP-04, CMP-05), release it and bump the pin — then use it. A defect in a DS
part is fixed in the DS, never with an override at the call site.
