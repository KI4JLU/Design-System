---
id: CMP-04
title: Premade components first
status: accepted
rule: If a shadcn registry (shadcn/ui, AI Elements, ReUI, or another free registry) has the component, the design system imports it with `npx shadcn@latest add` and changes only what the post-generation checklist allows; it is built from scratch only when no registry has one.
why: A hand-port or redesign drifts from upstream with every change and hides the fixes made to it; an import that differs only by the allowed steps can be diffed against its source and updated.
enforcement: review-only
enforcementNote: Review checks the fidelity diff against the registry source (step 4). No tool can tell whether a registry has a component, or whether a hunk maps to an allowed change.
decided: 2026-10-22
decidedIn: "#94"
---

**If a premade component exists in a shadcn registry (shadcn/ui, AI Elements
at `elements.ai-sdk.dev`, ReUI at `reui.io`, or another free registry), the DS takes it as
published. It does not write its own.** This holds whether or not a card
mentions it. A component is built from scratch only when no registry has one,
and the card says so.

1. **Import, don't port.** Install with `npx shadcn@latest add <name or registry
   URL>`. For AI Elements that URL is
   `https://elements.ai-sdk.dev/api/registry/<name>.json`, the current source
   (the older `registry.ai-sdk.dev/<name>.json` serves a stale revision).
   `components.json` registers it as `@ai-elements`, so `npx shadcn@latest add
   @ai-elements/<name>` installs from the same URL, and the shadcn MCP can
   search it. The `ai-elements` CLI does the same, but it is announced as deprecated, and
   `npx ai-elements` without `add <name>` installs **every** component. ReUI is
   registered as `@reui`, pinned to its Radix build (`/r/styles/radix-vega/`):
   ReUI has no `new-york` style and redirects it to `base-nova`, its Base UI
   build. Its Pro blocks need a licence and return 401. Copying the registry JSON and
   rewriting the code by hand is not an import. If the CLI fails, report it as a
   blocker. Don't work around it. Neither CLI may overwrite an existing DS file
   (`badge.tsx`, `shimmer.tsx`, …); revert any it touched.
2. **Change only what this checklist requires.** The allowed changes are the
   [post-generation checklist](https://github.com/KI4JLU/Design-System/blob/main/docs/COMPONENT_GUIDELINES.md#post-generation-checklist) steps (JLU tokens,
   the reverted `tokens.css` injection, the `@radix-ui/react-*` import, the
   sibling `*-variants.ts`, stories and tests), plus:
   - pointing a registry dependency at the **existing DS primitive** of the
     same name (Shimmer, Badge, CodeBlock, …) instead of a second copy;
   - dropping a heavy runtime the DS deliberately does not ship (`motion`,
     `streamdown`), with the smallest change that keeps the component working;
   - default labels translated to German, as a change to the string literals
     only (the logic that picks them stays upstream's);
   - a change a gate forces (e.g. moving a hook into a `*-context.ts` file for
     `react-refresh`), named in the PR.
3. **Everything else stays upstream.** That covers the component structure,
   behaviour, prop names and types, which elements are rendered, `asChild`, and
   function vs `forwardRef`. A bug or a11y defect in upstream is not fixed
   inside the import. It gets its own commit after the import,
   so the fix is visible against the original.
4. **Prove fidelity.** The PR lists the registry URL of every imported item.
   Diff each file against the registry source; every remaining hunk must map to
   an allowed change from step 2. The review checks this diff, not only the
   behaviour.
