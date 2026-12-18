---
id: ACT-02
title: Growing on hover — only a colour dot
status: proposed
rule: A control changes its fill on hover, never its size; the one exception is a round colour dot that is itself the control (`SpeakerColorPicker`).
why: A control that grows moves its neighbours and reads as a different control; the colour dot is the control itself, so growing it is its feedback.
enforcement: review-only
enforcementNote: "`no-press-squish.test` guards press only; nothing checks hover growth. Until the owner decides, this describes `SpeakerColorPicker` only."
---

A control changes its fill on hover, never its size. The one exception is a
round colour dot that is itself the control (`SpeakerColorPicker`'s dot and the
dots of its grid): it grows by a tenth (`scale-110`) and darkens under a 25 %
scrim (`bg-scrim/25` on a `::before`, so the ring stays as it is), after
ki-chat's avatar picker. The growth is `motion-safe` only and never on press
(`no-press-squish.test`). A new component that wants to grow on hover is a new
pattern: propose it (`PATTERN_GOVERNANCE.md`), do not copy this one.
