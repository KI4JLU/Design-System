---
id: CMP-02
title: className on shared components is layout-only
status: accepted
rule: "`className` on a design-system component sets layout only (width, margins, grid placement,
  `ml-auto`), never its look (colours, padding, typography)."
why: A component re-skinned at the call site diverges from Storybook. If it does not look right,
  a variant in the design system fixes it for Storybook and every app at once.
enforcement: lint
lint: design-system/layout-only-classname
severity: warn
enforcementNote: The lint rule flags symmetric paddings, font sizes and families, line height,
  tracking and wrapping or clipping classes on the controls it knows and on the card's parts
  (`CardStrip`, `CardHeader`, `CardContent`, `CardFooter`, `CardBand`, `CardHairline`; warn).
  It does not see `Card` itself, whose padding is the call site's when it has no parts, nor
  composition components such as `Container`.
decided: 2026-07-16
decidedIn: c18f3fe
---

Allowed: zero paddings (`p-0`, the sanctioned flush pattern), single-side paddings that inset
an overlaid icon (`pl-9`), and any padding on a field with `variant="inline"`, where the
surrounding frame owns the spacing. Genuine exceptions get an `eslint-disable` with a reason.
