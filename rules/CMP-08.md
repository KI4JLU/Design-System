---
id: CMP-08
title: A state changes colour, not type
status: accepted
rule: An element's states (muted, active, selected, checked, current, disabled, hover, focus) change
  its colour, fill, border or opacity, never its letter spacing, font size or weight. The one
  exception is the chosen entry of a list (active, selected, checked), which may also be medium weight.
why: Type that changes with a state makes entries of one list look like different elements, and
  text that grows or tightens moves its neighbours and its own truncation point. The owner saw a
  muted row as more widely spaced than a normal one, which it was not.
enforcement: review-only
enforcementNote: "Proposed: a lint rule `design-system/state-keeps-type` that flags `tracking-*`,
  `text-<size>` and `text-[…]` behind a state variant (`data-[state=…]:`, `aria-*:`,
  `disabled:`, `hover:`, `group-data-[state=…]/…:`, …) in a className, built once the rule is
  accepted. An arbitrary `text-[…]` counts only when its value is a length (`text-[13px]`), not
  a colour (`text-[color:…]`). `font-medium` behind the chosen states (`data-[state=checked]:`,
  `aria-selected:`, `aria-current:`, `data-[active]:`) passes; behind any other state it is
  flagged. A class chosen by a prop in a ternary (`active ? … : …`) is not visible to it; that
  part stays review-only."
decided: 2026-12-22
decidedIn: "#262"
---

A muted, selected or current entry is the same element as its neighbours in another state. It
keeps their font, size and letter spacing; the state shows in colour and fill. The do / don't
stories are under SidebarCard.

```tsx
// Do: the state is a colour
<span className={cn("text-sm", muted ? "text-outline" : "text-on-surface")}>{title}</span>

// Don't: the state changes the type
<span className={cn("text-sm", muted && "tracking-wide text-xs text-outline")}>{title}</span>
```

Different kinds of element may set different type: a section heading ("Verlauf") is not an entry,
and its type is its own whatever state the entries below it are in.

**Not affected:** a size variant (`size="sm"`), which is a different element chosen by the call
site, not a state.

## The exception: the chosen entry

The entry that is chosen — the current page, the open chat, the checked option — may be medium
weight next to its primary colour, so the choice still shows where colour alone is weak (in high
contrast, or for colour-blind readers). Only that state, and only `font-medium`: a muted, disabled
or hovered entry keeps the weight of its neighbours. The parts that use it today:

| Part | State | Classes |
|---|---|---|
| `NavItem` | `active` (both levels) | `bg-selected font-medium text-primary` |
| `SidebarCard` | `active` (primary tone) | `font-medium text-primary` |
| `SegmentedControl` | selected option, `variant="nav"` | `font-medium text-primary` |
| `SelectItem` | `data-[state=checked]` | `font-medium text-primary` |
| `DropdownMenuRadioItem` | `data-[state=checked]` | `font-medium text-primary` |
