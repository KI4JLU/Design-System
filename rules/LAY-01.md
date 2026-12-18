---
id: LAY-01
title: Pages are assembled from the templates
status: accepted
rule: A page uses the template of its category (`AppShellLayout`, `AuthLayout`,
  `DashboardLayout`, `WidgetChatLayout`, `TableLayout`, `SectionedGridLayout`) and never rebuilds
  a page skeleton in the app.
why: A forked layout drifts from the template with every change to it; a missing slot or variant
  added to the template reaches every page.
enforcement: review-only
enforcementNote: A hand-built skeleton is ordinary markup; nothing distinguishes it from a page's
  content for a lint rule.
decided: 2026-07-16
decidedIn: 2a15907
---

Missing slot or variant? Extend the template in the design system (owner review), don't fork the
layout. Which template for what, and its slots: Storybook `Templates/`, and
[COMPONENT_GUIDELINES.md → Layout & Templates](https://github.com/KI4JLU/Design-System/blob/main/docs/COMPONENT_GUIDELINES.md#layout--templates).
