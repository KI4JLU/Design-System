<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Content

Props declared in the design system; see [the index](../components.md).

## Markdown

A markdown text shown formatted and read-only.

`import { Markdown } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-content-markdown--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `string` |  | The markdown source. |
| `size` | `"default" \| "lg"` |  |  |
| `labels` | `Partial<MarkdownLabels>` |  | The words the renderer adds itself, default German: the copy button of a fenced code block, the state of a task list's checkbox (which has no text of its own to name it) and, for screen readers, the „eingefügt:" / „gelöscht:" before a change. |
| `changes` | `readonly MarkdownChange[]` |  | Show what changed instead of `children`: the new text with each replaced passage as `old → new` (`Highlight`: deleted struck through, inserted underlined), still formatted. |
| `images` | `boolean` | `false` | Load images (`![alt](url)`). |

Also takes the props of: `react`.
