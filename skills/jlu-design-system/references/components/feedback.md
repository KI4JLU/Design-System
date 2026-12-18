<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Feedback

Props declared in the design system; see [the index](../components.md).

## Alert

Inline, persistent status message in the page flow — a failed load, a form that did not save, a notice about the service.

`import { Alert } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-alert--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `tone` | `AlertTone`: `"neutral"`, `"info"`, `"success"`, `"warning"`, `"error"` | `"neutral"` | Status the alert reports: fill, text colour and default icon. |
| `layout` | `AlertLayout`: `"box"`, `"banner"`, `"pill"`, `"toast"`, `"row"`, `"strip"` | `"box"` | `box` (default): a rounded block in the page. |
| `live` | `"off" \| "polite" \| "assertive"` | `"off"` | Whether the alert is a live region. |
| `icon` | `React.ReactNode` |  | Replaces the tone's icon; `null` renders none. |
| `onDismiss` | `() => void` |  | Renders a close button that calls this. |
| `dismissLabel` | `string` | `"Schließen"` | Accessible name of the close button. |

Also takes the props of: `react`.

### AlertAction

Row of follow-up actions under the message — DS `Button`s, e.g. „Erneut versuchen".

`import { AlertAction } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### AlertDescription

The message, or its detail under a title.

`import { AlertDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### AlertTitle

The short headline.

`import { AlertTitle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the single child element instead of a `div` (e.g. an `<h3>`). |
| `time` | `Date` |  | When the message was raised. |

Also takes the props of: `react`.

## Badge

A short label for a state or a property: „Öffentlich", „Beta", „Fehler", a count.

`import { Badge } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-badge--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `dot` | `boolean` | `false` | Leading status dot in the tone color (live/online pills). |
| `asChild` | `boolean` | `false` | Merge the badge onto its child (a `<button>` or `<a>` for a clickable badge) — never `onClick` on the plain badge. |
| `color` | `string` |  | Colour-codes a filled badge outside the status tones — a category, say. |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "error" \| "primary" \| "secondary" \| "caution"` |  |  |
| `appearance` | `"filled" \| "text"` |  |  |

Also takes the props of: `react`.

## Empty

What a list, a page or a panel shows when it has nothing to show: an icon, a title, a line that says why, and the action that fills it.

`import { Empty } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-empty--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"default" \| "sm"`: `"sm"`, `"default"` | `"default"` |  |

Also takes the props of: `react`.

### EmptyContent

`import { EmptyContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### EmptyDescription

`import { EmptyDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### EmptyHeader

`import { EmptyHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### EmptyMedia

`import { EmptyMedia } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"icon" \| "default"` | `"default"` |  |

Also takes the props of: `react`.

### EmptyTitle

`import { EmptyTitle } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## InlineHint

A quiet line of extra information under a control or an area: an info icon and muted text, no box.

`import { InlineHint } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-inlinehint--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` | `React.ReactNode` |  | Default: lucide `Info`. |

Also takes the props of: `react`.

## Meter

A level on a known scale — a quota, a microphone's input level (Hirael `meter`, `role="meter"`).

`import { Meter } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-meter--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` | `number` |  | Amount used. |
| `min` | `number` | `0` | Lowest value on the scale. |
| `max` | `number` | `100` | The limit. |
| `segments` | `MeterSegmentData[]` |  | Parts of the total drawn as stacked fills, in order from the start of the track. |
| `tone` | `MeterTone`: `"info"`, `"success"`, `"warning"`, `"primary"`, `"destructive"`, `"track"`, `"chart-1"`, `"chart-2"`, `"chart-3"`, `"chart-4"` | `'primary'` | Fill colour below the first threshold, or always when there are none. |
| `thresholds` | `MeterThreshold[]` |  | Values that recolour the fill once reached, in any order. |
| `size` | `MeterSize`: `"sm"`, `"default"`, `"lg"` | `'default'` | Track height. |
| `getValueText` | `(value: number, max: number) => string` |  | Text read by screen readers instead of the bare numbers. |

Also takes the props of: `react`.

### MeterHeader

`import { MeterHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MeterIndicator

`import { MeterIndicator } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MeterLabel

`import { MeterLabel } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MeterLegend

`import { MeterLegend } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `format` | `(value: number) => React.ReactNode` |  | Format each segment's amount. |

Also takes the props of: `react`.

### MeterSegment

`import { MeterSegment } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `index` (required) | `number` |  | Position of the segment in the `segments` prop of `Meter`. |

Also takes the props of: `react`.

### MeterTrack

`import { MeterTrack } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MeterValue

`import { MeterValue } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `unit` | `string` |  | Unit shown after the limit, as in "38,2 von 100 GB". |

Also takes the props of: `react`.

## NoticeDialog

A notice the user has to answer before going on — an AI-use notice, changed terms.

`import { NoticeDialog } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-noticedialog--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` (required) | `boolean` |  | The app keeps it set until the notice is answered. |
| `title` (required) | `React.ReactNode` |  |  |
| `children` (required) | `React.ReactNode` |  | The notice text: one `<p>` per paragraph, links in it as `NoticeDialogLink`. |
| `links` | `NoticeDialogLinkItem[]` |  | Documents listed below the text, each opening in a new tab — only for documents the text does not name; otherwise link them in the text. |
| `details` | `React.ReactNode` |  | Content below the text that is not part of the dialog's description — for controls such as a disclosure with the full text of a notice the user has read before. |
| `newTabLabel` | `string` | `"öffnet in neuem Tab"` | Read by screen readers after each link, in the text, `details` and `links`. |
| `confirmLabel` | `React.ReactNode` |  | A checkbox the user has to tick before accepting; without it, accepting needs no tick. |
| `acceptLabel` | `React.ReactNode` | `"Akzeptieren"` |  |
| `declineLabel` | `React.ReactNode` | `"Ablehnen"` |  |
| `onAccept` (required) | `() => void` |  |  |
| `onDecline` (required) | `() => void` |  |  |
| `pending` | `boolean` | `false` | Accepting is in flight: the accept button stays disabled. |

### NoticeDialogLink

A link in a notice's text — "… in den <NoticeDialogLink href="/terms"> Nutzungsbedingungen</NoticeDialogLink> beschrieben." It opens in a new tab, so the notice stays open, and tells screen readers so.

`import { NoticeDialogLink } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `href` (required) | `string` |  |  |
| `newTabLabel` | `string` |  | Read by screen readers after the link text; defaults to the dialog's `newTabLabel`. |

Also takes the props of: `react`.

## PlayingIndicator

Marks what is sounding now: a speaker icon whose two sound arcs come in turn — none, the small one, both — in steps, 0.9 s a round, as ki-chat marks the sample being played.

`import { PlayingIndicator } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-playingindicator--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `animated` | `boolean` | `true` | Draws the arcs in turn; off, the speaker stands still with both arcs. |

Also takes the props of: `react`.

## Progress

A bar for a known share of work done, e.g. a file's upload.

`import { Progress } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-progress--docs)

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-progress`, `react`.

## ProgressRing

Shows a known percentage in the space of a composer action.

`import { ProgressRing } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-progressring--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `aria-label` | `string` |  | Defines a string value that labels the current element. |
| `tone` | `"warning" \| "error" \| "default" \| "warning" \| "error" \| "default"` |  |  |
| `value` (required) | `number` |  | The known percentage, clamped to 0–100. |
| `threshold` | `number` |  | A tick at this percentage (clamped to 0–100), shown before the value reaches it. |
| `size` | `keyof typeof progressRingSizes`: `"xs"`, `"sm"`, `"default"`, `"lg"` | `"default"` | The diameter: `default` matches a composer action, `xs` is the glyph inside an icon button. |
| `format` | `(value: number) => string` |  | Formats the value for assistive technology (`aria-valuetext`), e.g. per locale. |
| `aria-labelledby` | `string` |  | Identifies the element (or elements) that labels the current element. |

Also takes the props of: `react`.

## SegmentedMeter

Shows how several categories share a fixed capacity.

`import { SegmentedMeter } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-segmentedmeter--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `segments` (required) | `readonly SegmentedMeterShare[]` |  | The shares, in display order. |
| `threshold` | `{ value: number; label: string }` |  | A marker that stays at its percentage as the shares change; its visible label says what happens there. |
| `freeLabel` | `string` | `"Frei"` | The name of the unassigned share — translate it. |
| `format` | `(value: number) => string` | `percentText` | Formats the values of the bar's text alternative; pass the same function to the legend. |

Also takes the props of: `react`.

### SegmentedMeterLegend

Put the legend inside the meter to share its values, descriptions and colour keys.

`import { SegmentedMeterLegend } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `format` | `(value: number) => React.ReactNode` | `percentText` | Format each segment's amount. |

Also takes the props of: `react`.

## Shimmer

Shimmering status text for the moments an AI is working ("Denke nach …", "Suche tiefer …").

`import { Shimmer } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-shimmer--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `string` |  | The text that shimmers. |
| `as` | `React.ElementType` | `"p"` | Element to render. |
| `duration` | `number` | `2` | Seconds per sweep. |
| `spread` | `number` | `2` | Band half-width in px per character. |

Also takes the props of: `react`.

## Skeleton

A placeholder in the measures of content that is still loading (shadcn/ui `skeleton`).

`import { Skeleton } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-skeleton--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `shimmer` | `boolean` |  |  |
| `delay` | `number` |  |  |

Also takes the props of: `react`.

### SkeletonCover

A control as a skeleton, in its very place and measures: while `active`, the child stays where it is, invisible (it holds the size, takes no pointer or focus and is hidden from assistive technology), and a `Skeleton` covers exactly its box.

`import { SkeletonCover } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `active` (required) | `boolean` |  |  |
| `shape` | `"rounded" \| "circle"`: `"circle"`, `"rounded"` | `"rounded"` |  |
| `shimmer` | `boolean` |  |  |
| `delay` | `number` |  |  |

Also takes the props of: `react`.

### SkeletonText

Text as a skeleton: every heading (`h1`–`h6`) and paragraph inside becomes one bar as wide and as high as its own text, so the block has the very measures it will have once shown.

`import { SkeletonText } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `shimmer` | `boolean` |  |  |
| `delay` | `number` |  |  |
| `align` | `"start" \| "center"`: `"center"`, `"start"` | `"start"` |  |

Also takes the props of: `react`.

## Spinner

Shows that something is loading.

`import { Spinner } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-spinner--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `keyof typeof spinnerSizes`: `"sm"`, `"default"`, `"lg"` | `"default"` |  |
| `variant` | `"circle" \| "dots"` | `"circle"` | `circle` (default): a spinning ring. |
| `label` | `string` | `"Wird geladen …"` | Screen-reader label. |

Also takes the props of: `react`.

## StatusIndicator

The state of a row or an entry as a coloured dot — green done, amber waiting, red failed — or, while it is being worked on (`busy`), a spinner in the same place.

`import { StatusIndicator } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-feedback-statusindicator--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `tone` | `"success" \| "warning" \| "error" \| "neutral"`: `"neutral"`, `"success"`, `"warning"`, `"error"` | `"success"` | Dot colour. |
| `busy` | `boolean` | `false` | Replace the dot by a spinner: the entry is being worked on. |
| `busyLabel` | `string` |  | Screen-reader label of the spinner while `busy`. |

Also takes the props of: `react`.
