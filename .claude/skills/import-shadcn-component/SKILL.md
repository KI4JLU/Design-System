---
name: import-shadcn-component
description: Imports a premade component from a shadcn registry (shadcn/ui, AI Elements, ReUI, …) into the JLU Design System and normalises it to JLU tokens and DS primitives. Use whenever a component is to be added to this repo and a registry may already have it, or when the developer says "add the shadcn X" / "import X from AI Elements".
---

# Importing a shadcn component

The rule and every step live in
[docs/COMPONENT_GUIDELINES.md → "Premade components first"](../../../docs/COMPONENT_GUIDELINES.md#premade-components-first--a-standing-rule)
and its [post-generation checklist](../../../docs/COMPONENT_GUIDELINES.md#post-generation-checklist).
Read both before you start; this skill only gives the order.

1. **Search first.** Look the component up in the registries (the shadcn MCP, or the registry URLs
   the guideline names). Only when none has it is it built by hand — and the card says so.
2. **Import with the CLI**, on its own commit: `npx shadcn@latest add <name or URL>`. Revert any
   existing DS file the CLI overwrote and its injection into `src/tokens.css`.
3. **Normalise** with exactly the checklist's steps, nothing else. A bug or a11y defect upstream is
   fixed in a separate commit after the import.
4. **Export it** from `src/index.ts`, with a JSDoc sentence on the component saying what it is for.
5. **Regenerate** what is derived from the source, in this order: `node scripts/deprecations.mjs`
   if a `@deprecated` note changed (the manifest reads its output), then
   `node scripts/manifest.mjs`. `npm test` fails while they are stale.
6. **Prove fidelity** in the PR: the registry URL of every item and a diff against it, every hunk
   mapped to an allowed change.
7. **Ship** through the five gates and the Codex review ([codex-review](../codex-review/SKILL.md)).
