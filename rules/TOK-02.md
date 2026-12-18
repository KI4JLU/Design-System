---
id: TOK-02
title: No manual dark colour variants
status: accepted
rule: No `dark:` colour variants; tokens switch with the theme. `dark:` is only for the rare
  non-colour tweak.
why: A hand-written dark colour is a second theme next to the tokens, and it is wrong as soon as
  the tokens, the contrast setting or the accent change.
enforcement: review-only
enforcementNote: "`design-system/no-hardcoded-colors` (TOK-01) catches a palette colour behind
  `dark:`; a `dark:` with a token is valid syntax, and only a reviewer can tell whether it
  re-colours."
decided: 2026-07-15
decidedIn: 2bee696
---

Verify a new screen in both themes; a component needs no theme awareness when it is styled with
tokens.
