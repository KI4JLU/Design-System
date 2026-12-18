---
id: DLG-02
title: A dialog header holds eyebrow, title and description only
status: accepted
rule: A `DialogHeader` contains only a `DialogEyebrow` or `BreadcrumbBack` above, the
  `DialogTitle` and an optional `DialogDescription` — no other elements.
why: The header is the dialog's name and what it is for, read by a screen reader as the dialog's
  name and description. Anything else in it (fields, badges in a row of their own, actions) makes
  every dialog's top look different and pushes the content down.
enforcement: lint
lint: design-system/dialog-header-content
severity: warn
enforcementNote: The lint rule flags any other element directly inside a `DialogHeader` of the
  design system; actions there are DLG-01's and reported by its rule. An element produced by a
  variable or a function call is not visible to it.
decided: 2026-12-18
decidedIn: "#246"
---

The order is fixed: the eyebrow (a status `Badge`, or the title with a `DialogPager`) or the back
link of a second view (`BreadcrumbBack`, see [NAV-01](./NAV-01.md)) first, then the title, then the
description. A badge goes into a `DialogEyebrow`, not beside the title.

```tsx
<DialogHeader>
  <DialogEyebrow><Badge tone="primary">Einladung</Badge></DialogEyebrow>
  <DialogTitle>Projekt „Tetris"</DialogTitle>
  <DialogDescription>Anna lädt dich als Mitglied ein.</DialogDescription>
</DialogHeader>
```
