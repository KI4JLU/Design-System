---
id: DLG-01
title: Dialog actions live in the footer
status: accepted
rule: Every action of a dialog — a button, an icon action, a menu of actions — sits in its
  `DialogFooter`, never in the `DialogHeader` or its `DialogEyebrow`.
why: Actions beside the title put the primary action somewhere else in every dialog, and on a
  narrow screen the title runs under them. JustRAG's `MembersModal` placed „Hinzufügen" next to
  the header in a hand-built row; nothing stopped it.
enforcement: lint
lint: design-system/dialog-actions-in-footer
severity: warn
enforcementNote: The lint rule flags a `Button`, `IconAction`, `ActionMenu` or raw `<button>`
  inside a `DialogHeader` or `DialogEyebrow` of the design system, or in a row of its own beside
  the `DialogHeader`. The planned constrained dialog
  (PATTERN_GOVERNANCE.md §8, name and API not decided) would carry it at the api level.
decided: 2026-12-18
decidedIn: "#246"
---

The ✕ in the corner is the dialog's own and is not an action of its content. A `DialogPager`
in the eyebrow steps through a series; it is navigation, not an action, and stays allowed.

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

Where the trigger case came from: [PATTERN_GOVERNANCE.md §1](https://github.com/KI4JLU/Design-System/blob/main/docs/PATTERN_GOVERNANCE.md#1-why).
