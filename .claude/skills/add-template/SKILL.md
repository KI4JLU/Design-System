---
name: add-template
description: Adds a page template to the JLU Design System (src/templates/) — slots as props, an Anatomy story, a neutral Example story, an MDX page. Use when a new page layout is to become a template, or a template gets a new slot.
---

# Adding a template

The steps and their reasons are in
[docs/DESIGN_SYSTEM.md §6 → "Adding a template"](../../../docs/DESIGN_SYSTEM.md#6-contribution-process);
the vocabulary (template, anatomy, example screen) in [docs/ROADMAP.md](../../../docs/ROADMAP.md#vocabulary).
Read §6 first; this skill only gives the order and what is generated for you.

1. **Compose, don't style.** Only layout primitives and existing components, layout values only from
   tokens, no business logic. Responsive behaviour lives inside the template.
2. **Slots are props.** A slot is a prop typed `React.ReactNode`, or one whose comment carries
   `@slot`. Every prop gets a comment: the slots table, the props table, the manifest and the
   consumer skill's `templates.md` are all generated from it — never typed by hand.
3. **Two stories under `Templates/`:** `Anatomy` (`TemplateAnatomy`, a placeholder per slot,
   `showsEverySlot`) and `Example` (one neutral app in English, „JLU App", content in `args`).
   A product's real screens go to `src/examples/<product>/`, not here. Look at an existing
   template (`src/templates/page-layout.*`) for the shape.
4. **MDX page:** `SlotsTable` and `OptionsTable`; by hand only when to use it and responsive
   behaviour.
5. **Export it** from `src/index.ts` and run `npm run generate`; `npm test` fails while the
   manifest or the skill's references are stale.
6. **Check by hand** in both themes and at both widths, then ship through `npm run lint`,
   `npm run typecheck`, `npm test`, `npm run build` and `npm run build-storybook` (what CI runs)
   and the Codex review ([codex-review](../codex-review/SKILL.md)). The owner reviews a template
   before any app uses it.
