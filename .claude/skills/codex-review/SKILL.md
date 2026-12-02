---
name: codex-review
description: Runs the Codex review (openai/codex-plugin-cc) in the JLU Design System and triages its findings. Use before any implementation, change or fix ships — before committing for a PR — and whenever the developer asks for a Codex review or "/codex:review". Do NOT use for pure questions or read-only exploration.
---

# Codex review — every change is reviewed once before it ships

**Work is unreviewed until its Codex review has run.** Before that, never call it verified,
reviewed or validated. Green gates only mean the tree still builds.

There are two modes. Pick one before running anything:

- **Shipping gate** — you made a change and are about to commit it for a PR. Gates, review of the
  uncommitted working tree, fixes.
- **Review on request** — the developer asks for a review of something ("review my staged changes",
  "review this branch against main"). Read-only: run the review on the scope they named and report.
  Don't run gates or edit the tree unless they ask for fixes.

## Running Codex

`/codex:review` is marked `disable-model-invocation`, so the Skill tool can't call it; run the
companion script it uses directly, from the checkout or worktree that holds the work, with
`run_in_background: true`, and wait for the completion notification:

```bash
node "$(ls -d ~/.claude/plugins/cache/openai-codex/codex/*/ | sort -V | tail -1)scripts/codex-companion.mjs" \
  review --wait <scope>
```

- **Uncommitted work:** `--scope working-tree`. This is the only scope for the shipping gate —
  `--base` reviews committed history only and skips uncommitted work. It covers staged, unstaged
  and untracked changes alike; there is no staged-only or unstaged-only mode. For any narrower
  request, check `git status --short --untracked-files=all`: if anything outside the requested
  part is there, ask before reviewing the wider scope.
- **A committed branch:** `--base main` (or the base the developer names).

If Codex isn't available (not logged in, plugin missing), say so and ask. Never ship on a review
that didn't run, and never report one that stopped before its verdict as done — run it again.

## Shipping gate

1. **Gates.** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`,
   `npm run build-storybook` — the same steps CI runs. Run those exact invocations
   (`npm run typecheck`, not bare `tsc`: it also checks the vendored tests). Fix what they report by editing the
   code, never with an autofix flag (`--fix`, `prettier --write`, a snapshot-update flag): a gate
   that writes to the tree is no longer a gate.
2. **Review** with `--scope working-tree`.
3. **Triage.** Fix the real findings and re-run the gates they affect; ask the developer when a
   finding needs a decision; give a one-line reason for each finding you skip.
4. **Report** what shipped, the gate summary lines, the Codex findings (fixed or skipped), and
   the PR number. Call it "reviewed by a `/codex:review` run", in exactly those words and no
   stronger.

## Review on request

Run Codex on the scope the developer named and report its findings as they are, each with your
one-line read (real, needs a decision, or not a problem). Leave the tree untouched; fixes start
only when the developer asks for them.
