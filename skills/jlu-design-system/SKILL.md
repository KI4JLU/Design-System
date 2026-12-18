---
name: jlu-design-system
description: Builds product UI with the JLU design system (@ki4jlu/design-system) — which template a page starts from, which component fills each slot, which token styles it. Use whenever a page, screen, dialog, form, list or other UI is written or changed in an app that depends on @ki4jlu/design-system.
---

# Building UI with the JLU design system

Everything under `references/` is generated from the package's source, for the version installed
next to this file. Trust it over memory; when it and memory disagree, it is right. The same data as
JSON: `@ki4jlu/design-system/manifest.json`.

## Order of work

1. **Template first.** A page starts from a template: read [templates.md](references/templates.md)
   and pick the one whose sentence describes the page. Inside the app frame (`AppShellLayout`) the
   page is a second template — except a full-page chat, which is `ChatStage` itself
   (`WidgetChatLayout` is the embedded chat widget). Do not lay a page out by hand with `div`s
   and `flex`.
2. **Components into slots.** Find each piece in [components.md](references/components.md) — one
   sentence per component, by group — then read its props in the group's file under
   `references/components/`. A component listed with parts is composed from them.
3. **Tokens for anything left.** Spacing, colour, type, radius and shadow come from
   [tokens.md](references/tokens.md), as the class it names. Prefer the component over a token: a
   `Card` or `Button` sets its own.
4. **Nothing deprecated.** [deprecations.md](references/deprecations.md) lists what not to write
   and what to write instead. Hooks and helpers: [helpers.md](references/helpers.md).

## Rules

The app's lint (`@ki4jlu/design-system/eslint-plugin`) checks most of these; write code that passes it.

- Import only from `@ki4jlu/design-system` (or `/a2ui`), never from its `dist/` or `src/`.
- No hard-coded colour: no hex, `rgb()`, Tailwind palette class (`bg-blue-500`) or manual `dark:`
  colour. Colours switch with the theme on their own.
- No raw `<button>` or `<input>` where a component exists.
- `className` on a design-system component is for layout only (width, margin, grid placement),
  never to restyle it.

## When nothing fits

Do not build a look-alike or work around a defect in the app. Say what is missing; it is added or
fixed in the design system (https://github.com/KI4JLU/Design-System).
