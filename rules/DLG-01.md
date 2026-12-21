---
id: DLG-01
title: Dialog actions live in the footer or the toolbar
status: accepted
rule: Every action of a dialog — a button, an icon action, a menu of actions — sits in its
  `DialogFooter`, or in its `DialogToolbar` under the header when it acts on what the dialog
  shows; never in the `DialogHeader` or its `DialogEyebrow`.
why: Actions beside the title put the primary action somewhere else in every dialog, and on a
  narrow screen the title runs under them. JustRAG's `MembersModal` placed „Hinzufügen" next to
  the header in a hand-built row; nothing stopped it.
enforcement: lint
lint: design-system/dialog-actions-in-footer
severity: warn
enforcementNote: The lint rule flags a `Button`, `IconAction`, `ActionMenu` or raw `<button>`
  inside a `DialogHeader` or `DialogEyebrow` of the design system, or in a row of its own beside
  the `DialogHeader`; one inside a `DialogFooter` or `DialogToolbar` is where it belongs. The planned constrained dialog
  (PATTERN_GOVERNANCE.md §8, name and API not decided) would carry it at the api level.
decided: 2026-12-21
decidedIn: "#257"
---

The ✕ in the corner is the dialog's own and is not an action of its content. A `DialogPager`
in the eyebrow steps through a series; it is navigation, not an action, and stays allowed.

**Footer or toolbar.** The footer holds what finishes the dialog: confirm, save, cancel. A dialog
that shows something — a synced source, a document — has nothing to finish; what it offers acts
on the thing shown („Synchronisieren", rename). Those go in a `DialogToolbar` right under the
header, with facts about the thing between them; the window's own controls (enlarge) end that row.

```tsx
<DialogContent>
  <DialogHeader>
    <DialogTitle>Mitglieder</DialogTitle>
    <DialogDescription>Wer an diesem Thema mitarbeitet.</DialogDescription>
  </DialogHeader>
  …
  <DialogFooter>
    <DialogClose asChild><Button variant="outline">Abbrechen</Button></DialogClose>
    <Button>Hinzufügen</Button>
  </DialogFooter>
</DialogContent>
```

```tsx
<DialogContent>
  <DialogHeader>
    <DialogTitle>Press releases</DialogTitle>
    <DialogDescription>RSS feed · 4 entries · Active</DialogDescription>
  </DialogHeader>
  <DialogToolbar
    actions={<Button variant="ghost"><RefreshCw aria-hidden />Sync now</Button>}
    iconActions={<IconAction label="Rename"><Pencil aria-hidden /></IconAction>}
  >
    <>Last synced <strong>21.12.2026, 09:26</strong></>
    <>Next <strong>22.12.2026, 03:00</strong></>
  </DialogToolbar>
  …
</DialogContent>
```

Where the trigger case came from: [PATTERN_GOVERNANCE.md §1](https://github.com/KI4JLU/Design-System/blob/main/docs/PATTERN_GOVERNANCE.md#1-why).
