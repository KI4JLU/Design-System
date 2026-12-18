---
id: ACT-01
title: Delete and remove actions use a destructive variant
status: accepted
rule: Every action that deletes or removes something uses a destructive variant (`ghost-destructive`, `destructive-outline` or `destructive`), never a neutral `ghost` or `outline` with a trash icon.
why: Next to Abbrechen and Speichern a neutral delete does not look dangerous, not even on hover.
enforcement: review-only
enforcementNote: Whether an action deletes is in its handler and its label, not in anything lint can see.
decided: 2026-10-21
decidedIn: "#87"
---

**Every action that deletes or removes something uses a destructive variant.**
Never a neutral `ghost` or `outline` with a trash icon: next to Abbrechen and
Speichern it does not look dangerous, not even on hover. Which one fits where:

| Where | Variant |
|-------|---------|
| Dialog footer, toolbar, selection bar, table or list row (also icon-only, also next to outlined controls: a transcript's trash beside its „+“, a queued file's ✕) | `ghost-destructive` — red text, error container on hover |
| A secondary danger standing next to other actions ("Deaktivieren", "Zugriff widerrufen") | `destructive-outline` — red border and text, fills red on hover |
| The confirm step ("Wirklich löschen?") | `destructive` — filled red |

Menus follow the same rule: `<DropdownMenuItem variant="destructive">`, or
`destructive: true` on an `ActionMenu` action.

```tsx
// SettingsDialog footer: delete + status left, Abbrechen + Speichern right.
// The footer spreads its two children apart, so delete and status share one wrapper.
footer={(
  <>
    <div className="flex items-center gap-3">
      <Button variant="ghost-destructive" onClick={() => setConfirming(true)}>
        <Trash2 aria-hidden="true" className="size-4" />
        Löschen
      </Button>
      <span className="text-sm text-on-surface-variant">{status}</span>
    </div>
    <div className="flex gap-2">
      <Button variant="outline" onClick={close}>Abbrechen</Button>
      <Button onClick={save}>Speichern</Button>
    </div>
  </>
)}

// The confirm step it opens:
<DialogFooter>
  <DialogClose asChild><Button variant="outline">Abbrechen</Button></DialogClose>
  <Button variant="destructive" onClick={remove}>Endgültig löschen</Button>
</DialogFooter>
```

The remove `×` on a `PromptInputAttachment` or `TokenInputChip` is a remove
action too, so it is red at rest. On hover the attachment `×` lays the error
container under itself (`ghost-destructive`); the chip `×` fills red
(`error` with `on-error`), because the error chip's own background is the
error container.

Live: Storybook `Components/Actions/Button → Delete Actions` and
`Components/Overlays/SettingsDialog → Delete In Footer`.
