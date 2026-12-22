---
id: CMP-08
title: A state changes colour, never size or letter spacing
status: proposed
rule: An element's states (muted, active, selected, checked, current, disabled, hover, focus) change
  its colour, fill, border or opacity, never its letter spacing or font size; two entries of the
  same kind set the same size and letter spacing (font weight is still open, see the record).
why: Type that changes with a state makes entries of one list look like different elements, and
  text that grows or tightens moves its neighbours and its own truncation point. The owner saw a
  muted row as more widely spaced than a normal one, which it was not.
enforcement: review-only
enforcementNote: "Proposed: a lint rule `design-system/state-keeps-type` that flags `tracking-*`,
  `text-<size>` and `text-[…]` behind a state variant (`data-[state=…]:`, `aria-*:`,
  `disabled:`, `hover:`, `group-data-[state=…]/…:`, …) in a className, built once the rule is
  accepted. An arbitrary `text-[…]` counts only when its value is a length (`text-[13px]`), not
  a colour (`text-[color:…]`). A class chosen by a prop in a ternary (`active ? … : …`) is not visible to it; that
  part stays review-only."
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

## Open: font weight

The rule leaves font weight out until the owner decides. Weight also changes a text's width, but
five parts use it today to mark the chosen entry, next to its primary colour:

| Part | State | Classes |
|---|---|---|
| `NavItem` | `active` (both levels) | `bg-selected font-medium text-primary` |
| `SidebarCard` | `active` (primary tone) | `font-medium text-primary` |
| `SegmentedControl` | selected option, `variant="nav"` | `font-medium text-primary` |
| `SelectItem` | `data-[state=checked]` | `font-medium text-primary` |
| `DropdownMenuRadioItem` | `data-[state=checked]` | `font-medium text-primary` |

Either weight joins the rule, and these five mark the choice by colour (and the check mark) only,
or the rule names weight as the one allowed exception for the chosen entry of a list.
