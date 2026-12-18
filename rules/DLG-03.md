---
id: DLG-03
title: Every dialog has a DialogTitle
status: accepted
rule: Every `DialogContent` contains a `DialogTitle`, and a modal is always the design system's
  `Dialog`, never a hand-rolled one.
why: The title is the dialog's accessible name; without it a screen reader announces an unnamed
  dialog. Radix gives focus trap, Escape to close, scroll lock and the ARIA roles for free, which a
  hand-rolled modal does not.
enforcement: runtime
enforcementNote: Radix logs an error in development when a `DialogContent` has no `DialogTitle`.
decided: 2026-07-15
decidedIn: 2bee696
---

The close ✕ is included automatically. Usage: [COMPONENT_GUIDELINES.md → Dialog](https://github.com/KI4JLU/Design-System/blob/main/docs/COMPONENT_GUIDELINES.md#dialog).
