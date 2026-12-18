---
id: NAV-01
title: Back navigation is BreadcrumbBack
status: accepted
rule: A view that has a parent level — a dialog's second view, a sub-page — goes back with `BreadcrumbBack` above its title, never a bare ← icon button.
why: One back link that names the path to the parent level reads the same everywhere; a bare arrow says neither where it goes nor that it is the only way back.
enforcement: review-only
enforcementNote: A ← icon button is an ordinary `IconAction`; what it does is in its handler.
decided: 2026-10-13
decidedIn: 8c3782c
---

A view that has a parent level — a dialog's second view, a sub-page — goes back
with **`BreadcrumbBack`**, never a bare ← icon button:

```tsx
<DialogHeader>
  <BreadcrumbBack trail={["Tetris", "Mitglieder"]} onClick={backToMembers} />
  <DialogTitle>Mitglieder hinzufügen</DialogTitle>
</DialogHeader>
```

- It sits **above the title**, left-aligned with it: "‹ Tetris · Mitglieder",
  the path to the parent level, as one link back one level.
- In a dialog, every other exit agrees with it: **"Abbrechen" and a tab's
  "Fertig" return to the parent view**, they do not close the dialog — only the
  ✕ does. Otherwise "Abbrechen" duplicates the ✕, and a tab without
  "Abbrechen" has no way back.
- The view's actions stay in the `DialogFooter` (see Dialog).
- Outside a `DialogHeader` — a sub-view inside a settings section or a page section —
  use **`SubViewHeader`**: the same back link above the title (an `<h3>` by default),
  plus an optional description. Never rebuild it from `BreadcrumbBack` and a heading.
- A page outside the app shell that can be reached from several places (a legal
  page, from the login or from the app) has no single parent, so no breadcrumb:
  **`PageHeader`'s `home`** puts the app's logo above the title as a link home.
  Not a back button in the header's (deprecated) `actions` or the `PageToolbar` —
  the toolbar holds the page's controls, not its way out.

For a page inside a deeper hierarchy, use the full trail (`Breadcrumb` >
`BreadcrumbList` > `BreadcrumbItem` / `BreadcrumbSeparator`, the current page
as `BreadcrumbPage`).
