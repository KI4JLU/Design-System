---
id: CMP-01
title: Use shared components
status: accepted
rule: UI is built from `@ki4jlu/design-system` (Button, Card, Input, Label, Dialog, the form field
  primitives) instead of raw `<button>` / `<input>` or ad-hoc card `<div>`s.
why: A raw control misses the focus ring, the tokens, the sizes and the states the shared one
  carries, and drifts from Storybook with every change to it.
enforcement: lint
lint: design-system/no-raw-ui-elements
severity: warn
enforcementNote: The lint rule flags raw `<button>` and `<input>` (warn); an ad-hoc card is
  review-only. A raw control needs a one-line justification in the PR (an `eslint-disable` with
  the reason).
decided: 2026-07-15
decidedIn: 2bee696
---

Some low-level controls legitimately stay raw (dropdown internals, range or colour inputs,
borderless inline fields); those carry the `eslint-disable` with a reason. A `<button>` that is the
render target of `<Button asChild>` or `<Badge asChild>` is the component's own and not flagged.
