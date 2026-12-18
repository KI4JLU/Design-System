---
id: TOK-01
title: No hardcoded colours
status: accepted
rule: Every colour goes through a semantic token (`bg-primary`, `text-on-surface`,
  `border-outline-variant`, `bg-success`, …), never a palette class (`bg-blue-500`), a hex value
  or a translucent black (`bg-black/50` is `bg-scrim/50`).
why: Tokens carry the theme, the contrast setting and the accent colour; a palette colour is
  wrong in at least one of them.
enforcement: lint
lint: design-system/no-hardcoded-colors
decided: 2026-07-15
decidedIn: 2bee696
---

Which token is for what: [TOKENS.md](https://github.com/KI4JLU/Design-System/blob/main/docs/TOKENS.md), generated from `src/tokens.css`, and the
Storybook page „Tokens". Opaque `white` / `black` stay allowed (contrast overlays). A genuine
exception gets an `eslint-disable` with a reason.
