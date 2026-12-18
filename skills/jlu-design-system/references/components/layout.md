<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Layout

Props declared in the design system; see [the index](../components.md).

## SplitBoard

Two panes side by side, as a source and its result: stacked below 42rem of the board's own width (a container query, so it follows a narrowed column and not only the window) and in two equal columns from there.

`import { SplitBoard } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-layout-splitboard--docs)

Also takes the props of: `react`.

### SplitBoardBody

The part of a pane that holds the field, and what floats over it (`SplitBoardCorner`): a positioning context that fills the pane's height.

`import { SplitBoardBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### SplitBoardContent

A read-only field in a pane's place, for content that is shown and not typed in: a formatted result (`Markdown`), a preview.

`import { SplitBoardContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### SplitBoardCorner

A control over the top end corner of a `SplitBoardBody`: a clear button, a lock badge.

`import { SplitBoardCorner } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `inset` | `"button" \| "badge"` |  |  |

Also takes the props of: `react`.

### SplitBoardFooter

The foot of a pane: what it counts on the start side (a character count) and what can be done with its text on the end side (copy, improve).

`import { SplitBoardFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### SplitBoardPane

One pane: a column that may shrink (`min-w-0`), its body growing and its footer at the foot.

`import { SplitBoardPane } from "@ki4jlu/design-system";`

Also takes the props of: `react`.
