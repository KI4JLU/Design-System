---
id: CMP-03
title: Controls are never shrunk to fit
status: accepted
rule: A button's label fits at its stock size — no `leading-tight`, `break-words`, `truncate` or
  crushed paddings to squeeze it in.
why: A squeezed control stops looking like the others and its label breaks or disappears; three
  squeezed footer buttons on the connector cards were the origin.
enforcement: review-only
enforcementNote: The squeezing classes are caught by `design-system/layout-only-classname` under
  CMP-02. What to do instead — fewer actions, or icon buttons — is a design call lint cannot make.
decided: 2026-07-16
decidedIn: d9a3631
---

If the space cannot hold the actions, reduce the number of actions or switch to icon buttons with
`aria-label` (`IconAction`).
