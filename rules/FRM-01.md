---
id: FRM-01
title: No placeholder of mask characters
status: accepted
rule: A field's placeholder is never a row of mask characters (`••••••••`, `********`); a secret
  field has no placeholder.
why: It reads as a filled-in password, so people take the field for done, and password managers
  and screen readers get nothing from it.
enforcement: lint
lint: design-system/no-masked-placeholder
decided: 2026-12-08
decidedIn: "#205"
---

What belongs in the field is said by its label or its help text. The lint rule flags every
`placeholder` that can statically be seen to consist of mask characters only, on any element,
since the field may be a wrapper.
