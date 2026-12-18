---
id: API-01
title: No deprecated APIs
status: accepted
rule: A consumer does not use a deprecated export or prop of the design system; it moves to the
  replacement the deprecation names before the removal version.
why: A deprecated API is removed in a named version; code that still uses it breaks on that
  update, and the scan for it should be a lint result, not a manual task.
enforcement: lint
lint: design-system/no-deprecated
decided: 2026-12-18
decidedIn: 2ba5b34
---

What is deprecated, the replacement and the removal version: Storybook „Deprecated APIs",
generated from the `@deprecated` notes like the lint rule. How to deprecate:
[DESIGN_SYSTEM.md §6](https://github.com/KI4JLU/Design-System/blob/main/docs/DESIGN_SYSTEM.md#6-contribution-process), „Deprecating an API".
