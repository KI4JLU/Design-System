# Agents in the JLU Design System

Read [CLAUDE.md](./CLAUDE.md) first: commit format, premade components first, worktrees, the Codex
review. Then pick the skill for the task:

| Task | Skill |
|---|---|
| Build UI in an app that uses `@ki4jlu/design-system` | [jlu-design-system](./skills/jlu-design-system/SKILL.md) — ships in the package |
| Add a component that a shadcn registry has | [import-shadcn-component](./.claude/skills/import-shadcn-component/SKILL.md) |
| Add or change a page template | [add-template](./.claude/skills/add-template/SKILL.md) |
| Review a change before it ships | [codex-review](./.claude/skills/codex-review/SKILL.md) |
| Story tests in Vitest | [storybook-vitest-addon](./.claude/skills/storybook-vitest-addon/SKILL.md) |
| Look up a design rule (lint messages name its ID) | [rules/INDEX.md](./rules/INDEX.md) — generated, ships in the package |
| Propose a pattern or design rule | [docs/PATTERN_GOVERNANCE.md](./docs/PATTERN_GOVERNANCE.md) §7 |

What is generated, and from what: [docs/ROADMAP.md](./docs/ROADMAP.md). After changing an export, a
prop comment, a token or a rule record, run `npm run generate` (every generator, in order); `npm test`
fails while their output is stale.
