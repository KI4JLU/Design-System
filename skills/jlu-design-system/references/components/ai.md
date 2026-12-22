<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# AI

Props declared in the design system; see [the index](../components.md).

## A2uiView

Shows an interface an agent describes with A2UI (https://a2ui.org), built from design-system components.

`import { A2uiView } from "@ki4jlu/design-system/a2ui";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-a2uiview--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `messages` (required) | `readonly unknown[]` |  | The agent's A2UI v1.0 messages, complete and in order. |
| `onAction` (required) | `(message: A2uiActionMessage) => void` |  |  |
| `disabled` | `boolean` | `false` | Locks every control, e.g. while an action is on its way. |
| `fallback` | `React.ReactNode` | `null` | Shown when the messages are no surface this catalog can show. |

## ChainOfThought

The steps a model took on the way to its answer — a search, its results, a conclusion — folded under one line.

`import { ChainOfThought } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-chainofthought--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |

Also takes the props of: `react`.

### ChainOfThoughtContent

`import { ChainOfThoughtContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### ChainOfThoughtHeader

`import { ChainOfThoughtHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ChainOfThoughtImage

`import { ChainOfThoughtImage } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `caption` | `string` |  |  |

Also takes the props of: `react`.

### ChainOfThoughtSearchResult

`import { ChainOfThoughtSearchResult } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `dot` | `boolean` |  | Leading status dot in the tone color (live/online pills). |
| `asChild` | `boolean` |  | Merge the badge onto its child (a `<button>` or `<a>` for a clickable badge) — never `onClick` on the plain badge. |
| `color` | `string` |  | Colour-codes a filled badge outside the status tones — a category, say. |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "error" \| "primary" \| "secondary" \| "caution"` |  |  |
| `appearance` | `"filled" \| "text"` |  |  |

Also takes the props of: `react`.

### ChainOfThoughtSearchResults

`import { ChainOfThoughtSearchResults } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ChainOfThoughtStep

`import { ChainOfThoughtStep } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` | `LucideIcon` | `DotIcon` |  |
| `label` (required) | `ReactNode` |  |  |
| `description` | `ReactNode` |  |  |
| `status` | `ChainOfThoughtStepStatus`: `"active"`, `"pending"`, `"complete"`, `"waiting"`, `"failed"`, `"declined"`, `"stopped"` | `"complete"` | Where the step is in its lifecycle. |
| `collapsible` | `boolean` | `false` | The step's detail (children) folds under its label: the label becomes a toggle with a chevron. |
| `open` | `boolean` |  | Controlled open state of a collapsible step's detail. |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `appear` | `boolean` | `true` | Fade and slide in on mount (default). |

Also takes the props of: `react`.

## ChatBubble

Conversation bubble with the messenger-style asymmetric corner.

`import { ChatBubble } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-chatbubble--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `from` | `"user" \| "assistant"` |  |  |

Also takes the props of: `react`.

## ChatStage

The column of a full-page chat: messages (or an empty state), composer and footer.

`import { ChatStage } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-chatstage--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `empty` | `boolean` | `false` | No messages yet: the content (an empty state) and the composer sit together in the vertical centre. |
| `header` | `React.ReactNode` |  | A centred row above the content, in both states: what the chat was started as (a role badge), a way back. |
| `composer` | `React.ReactNode` |  | The composer (PromptInput), with anything under it (PromptSuggestions). |
| `footer` | `React.ReactNode` |  | Pinned to the bottom of the column in both states (an answer disclaimer) — not to the composer, which is centred in an empty chat. |
| `footerId` | `string` |  | `id` of the footer element. |
| `width` | `ChatStageWidth`: `"wide"`, `"comfortable"`, `"full"` | `"comfortable"` | The user's chat width: how wide the column may grow on a large screen — `comfortable` up to 60rem, `wide` up to 80rem, `full` all of the stage. |
| `align` | `"center" \| "start"` | `"center"` | Where an empty chat sits: `center` (default) centres content and composer together; `start` keeps them at the top, so content that grows (an editor opening under a title) grows downwards and the title stays put. |

Also takes the props of: `react`.

### ChatStageColumn

A box on the stage's centre axis: the transcript or the empty state.

`import { ChatStageColumn } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the child (e.g. `MessageScrollerContent`) as the column. |

Also takes the props of: `react`.

## InlineCitationCard

A numbered source chip inside an answer's text; a card with the source opens from it.

`import { InlineCitationCard } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-inlinecitation--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `openDelay` | `number` | `300` | Hover intent before the card opens, in ms. |
| `closeDelay` | `number` | `150` | Grace period for the pointer to travel between chip and card, in ms. |
| `openOnHover` | `boolean` | `true` | `false`: the card opens only on click or Enter, never on hover. |

Also takes the props of: `@radix-ui/react-popover`.

### InlineCitation

`import { InlineCitation } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### InlineCitationCardBody

`import { InlineCitationCardBody } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `padding` | `"default" \| "none"` |  | `default`: the panel pads its content. |
| `size` | `"default" \| "md" \| "lg"`: `"default"`, `"lg"`, `"md"` |  | `default` 18rem, `md` 20rem (a compact summary), `lg` 24rem (an inbox list). |

Also takes the props of: `@radix-ui/react-dismissable-layer`, `@radix-ui/react-popover`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### InlineCitationCardTrigger

`import { InlineCitationCardTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `sources` | `string[]` | `[]` | AI Elements' default content (hostname +N) when no children are given. |
| `asChild` | `boolean` | `false` | Open the card from the child element (a `Button`, an `IconAction`) instead of the number chip: it keeps its own look and gets the card's hover intent, pin on click or Enter, and ARIA. |

Also takes the props of: `react`.

### InlineCitationQuote

`import { InlineCitationQuote } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### InlineCitationSource

`import { InlineCitationSource } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` | `string` |  |  |
| `url` | `string` |  |  |
| `description` | `string` |  |  |

Also takes the props of: `react`.

### InlineCitationText

`import { InlineCitationText } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## Message

One turn of a conversation: the user's message or the assistant's answer, with its actions under it.

`import { Message } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-message--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `from` (required) | `UIMessage["role"]`: `"user"`, `"assistant"`, `"system"` |  |  |

Also takes the props of: `react`.

### MessageAction

`import { MessageAction } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"ghost"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm" \| "icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |
| `tooltip` | `string` |  |  |
| `label` | `string` |  |  |

Also takes the props of: `react`.

### MessageActions

`import { MessageActions } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MessageBranch

`import { MessageBranch } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `defaultBranch` | `number` | `0` |  |
| `branch` | `number` |  | Controlled current branch index (pair with `onBranchChange`). |
| `totalBranches` | `number` |  | The number of branches, for a consumer that renders only the current one (e.g. a server-side message tree). |
| `onBranchChange` | `(branchIndex: number) => void` |  |  |

Also takes the props of: `react`.

### MessageBranchContent

`import { MessageBranchContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MessageBranchNext

`import { MessageBranchNext } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |
| `formatLabel` | `(target: number, total: number) => string` | `(target, total) => 'Nächste Version (${target} von ${total})'` | The button's name from the version it goes to (1-based) and the total. |

Also takes the props of: `react`.

### MessageBranchPage

`import { MessageBranchPage } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `format` | `(current: number, total: number) => ReactNode` | `defaultFormatPage` | Replaces the default „N von M" (1-based current branch, total). |

Also takes the props of: `react`.

### MessageBranchPrevious

`import { MessageBranchPrevious } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |
| `formatLabel` | `(target: number, total: number) => string` | `(target, total) => 'Vorherige Version (${target} von ${total})'` | The button's name from the version it goes to (1-based) and the total. |

Also takes the props of: `react`.

### MessageBranchSelector

`import { MessageBranchSelector } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` |  |  |

Also takes the props of: `react`.

### MessageContent

`import { MessageContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MessageResponse

`import { MessageResponse } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### MessageToolbar

`import { MessageToolbar } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## MessageScroller

The scrolling list of a chat's messages, which follows a streaming answer.

`import { MessageScroller } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-messagescroller--docs)

Also takes the props of: `react`.

### MessageScrollerButton

`import { MessageScrollerButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"outline"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `label` | `string` |  | Screen-reader label. |

Also takes the props of: `@shadcn/react`, `react`.

### MessageScrollerContent

`import { MessageScrollerContent } from "@ki4jlu/design-system";`

Also takes the props of: `@shadcn/react`, `react`.

### MessageScrollerItem

`import { MessageScrollerItem } from "@ki4jlu/design-system";`

Also takes the props of: `@shadcn/react`, `react`.

### MessageScrollerProvider

`import { MessageScrollerProvider } from "@ki4jlu/design-system";`

Also takes the props of: `@shadcn/react`.

### MessageScrollerViewport

`import { MessageScrollerViewport } from "@ki4jlu/design-system";`

Also takes the props of: `@shadcn/react`, `react`.

## PromptInput

The chat composer's form: it owns the draft, the attachments and the submit.

`import { PromptInput } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-promptinput--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `accept` | `string` |  |  |
| `multiple` | `boolean` |  |  |
| `globalDrop` | `boolean` |  |  |
| `dropLabel` | `string` | `"Dateien hier ablegen"` |  |
| `dropZoneScope` | `"self" \| "page"`: `"page"`, `"self"` | `"self"` |  |
| `syncHiddenInput` | `boolean` |  |  |
| `maxFiles` | `number` |  |  |
| `maxFileSize` | `number` |  |  |
| `onError` | `(err: { code: "max_files" \| "max_file_size" \| "accept"; message: string; }) => void` |  |  |
| `onSubmit` (required) | `( message: PromptInputMessage, event: Parameters<NonNullable<ComponentProps<"form">["onSubmit"]>>[0], ) => void \| Promise<void>` |  |  |

Also takes the props of: `react`.

### PromptInputActionAddAttachments

`import { PromptInputActionAddAttachments } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"default" \| "destructive"` |  |  |
| `selected` | `boolean` |  |  |
| `label` | `string` | `"Add photos or files"` |  |

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### PromptInputActionMenu

`import { PromptInputActionMenu } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dropdown-menu`.

### PromptInputActionMenuContent

`import { PromptInputActionMenuContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### PromptInputActionMenuItem

`import { PromptInputActionMenuItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"default" \| "destructive"` |  |  |
| `selected` | `boolean` |  |  |

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### PromptInputActionMenuTrigger

`import { PromptInputActionMenuTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `size` | `"pill" \| "xs" \| "sm" \| "icon-sm" \| "icon-xs"` |  |  |

Also takes the props of: `react`.

### PromptInputBody

`import { PromptInputBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputButton

`import { PromptInputButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"ghost"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `size` | `"pill" \| "xs" \| "sm" \| "icon-sm" \| "icon-xs"` |  |  |

Also takes the props of: `react`.

### PromptInputChip

A chip in the composer's attachment row for something that is not a file — a chosen skill: an attachment chip's look (`AttachmentChip`) with its own glyph and no preview.

`import { PromptInputChip } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` (required) | `ReactNode` |  | A 12px glyph before the label (a lucide icon). |
| `label` (required) | `string` |  |  |
| `onRemove` | `() => void` |  | Shows the remove button (top right, on hover / focus). |
| `removeLabel` | `string` | `"Remove"` | The remove button's name, e.g. "Skill deep-research entfernen". |

Also takes the props of: `react`.

### PromptInputCommand

`import { PromptInputCommand } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputCommandEmpty

`import { PromptInputCommandEmpty } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputCommandGroup

`import { PromptInputCommandGroup } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputCommandInput

`import { PromptInputCommandInput } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputCommandItem

`import { PromptInputCommandItem } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputCommandList

`import { PromptInputCommandList } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputCommandSeparator

`import { PromptInputCommandSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### PromptInputFooter

`import { PromptInputFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputHeader

`import { PromptInputHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputHoverCard

`import { PromptInputHoverCard } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-hover-card`.

### PromptInputHoverCardContent

`import { PromptInputHoverCardContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-hover-card`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### PromptInputHoverCardTrigger

`import { PromptInputHoverCardTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### PromptInputProvider

Optional global provider that lifts PromptInput state outside of PromptInput.

`import { PromptInputProvider } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `initialInput` | `string` | `""` |  |

Also takes the props of: `react`.

### PromptInputSelect

`import { PromptInputSelect } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-select`.

### PromptInputSelectContent

`import { PromptInputSelectContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `@radix-ui/react-select`, `react`.

### PromptInputSelectItem

`import { PromptInputSelectItem } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-select`, `react`.

### PromptInputSelectTrigger

`import { PromptInputSelectTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"field" \| "ghost" \| "editable"`: `"ghost"`, `"field"`, `"editable"` |  | `field` (default): the framed form field. |

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### PromptInputSelectValue

`import { PromptInputSelectValue } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-select`, `react`.

### PromptInputSpeechButton

`import { PromptInputSpeechButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `size` | `"pill" \| "xs" \| "sm" \| "icon-sm" \| "icon-xs"` |  |  |
| `textareaRef` | `RefObject<HTMLTextAreaElement \| null>` |  |  |
| `onTranscriptionChange` | `(text: string) => void` |  |  |

Also takes the props of: `react`.

### PromptInputSubmit

`import { PromptInputSubmit } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"default"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `size` | `"pill" \| "xs" \| "sm" \| "icon-sm" \| "icon-xs"` | `"icon-sm"` |  |
| `status` | `ChatStatus`: `"error"`, `"submitted"`, `"streaming"`, `"ready"` |  |  |
| `voice` | `{ onActivate: () => void; label: string; active?: boolean }` |  | Voice input for the idle state. |
| `idle` | `boolean` |  | The draft is empty — consumer-controlled, the button cannot read an uncontrolled textarea. |

Also takes the props of: `react`.

### PromptInputTab

`import { PromptInputTab } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputTabBody

`import { PromptInputTabBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputTabItem

`import { PromptInputTabItem } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputTabLabel

`import { PromptInputTabLabel } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputTabsList

`import { PromptInputTabsList } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputTextarea

`import { PromptInputTextarea } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputTools

`import { PromptInputTools } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## PromptInputAdaptiveTextarea

The composer's textarea in two layouts, switched by its own content.

`import { PromptInputAdaptiveTextarea } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-promptinputadaptivetextarea--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `inlineLeft` | `number` | `0` | Space to keep clear on the left in one-line mode (px). |
| `inlineRight` | `number` | `0` | Space to keep clear on the right in one-line mode (px). |
| `laneHeight` | `number` | `48` | Height of the control bar below the text in multi-line mode (px). |
| `maxHeight` | `number` | `240` | Max height of the text box before it scrolls (px). |

Also takes the props of: `react`.

## PromptInputAttachment

A file attached to the message being written: a chip in the composer with a preview on hover, a remove button, and the state of its upload.

`import { PromptInputAttachment } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-promptinputattachment--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `className` | `string` |  |  |
| `data` (required) | `FileUIPart & { id: string }` |  |  |
| `status` | `PromptInputAttachmentStatus`: `"error"`, `"uploading"` |  | `uploading`: spinner in place of the file glyph, `aria-busy`. |
| `statusMessage` | `string` |  | What the status means, in the consumer's language: read out with the chip and shown above the preview in the hover card (e.g. the upload error). |

Also takes the props of: `react`.

### PromptInputAttachments

`import { PromptInputAttachments } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `(attachment: FileUIPart & { id: string }) => ReactNode` |  |  |
| `leading` | `ReactNode` |  | Chips before the files: a chosen skill (`PromptInputChip`) or something that is no file (`AttachmentChip` with an `icon`, e.g. a knowledge base attached to the message). |
| `separated` | `boolean` | `false` | A hairline under the row, between the chips and the text, fading in and out from the composer's corner radius on both sides. |

Also takes the props of: `react`.

## PromptInputDrawer

The tray; `open` is whether its body shows (folded: only the header row).

`import { PromptInputDrawer } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-promptinputdrawer--docs)

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### PromptInputChoice

One option: a toggle button (`aria-pressed`), not a radio — arrow keys do not change the answer, so a single choice can act as soon as it is picked.

`import { PromptInputChoice } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `indicator` (required) | `"radio" \| "checkbox"`: `"checkbox"`, `"radio"` |  | A radio for one of several, a checkbox where several can apply. |
| `checked` (required) | `boolean` |  |  |
| `shortcut` | `React.ReactNode` |  | The key that picks it ("1", "⌥1"), shown at the end of its first line. |

Also takes the props of: `react`.

### PromptInputChoiceDescription

`import { PromptInputChoiceDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputChoiceGroup

The options of the question; name it with `aria-labelledby` (the question's text).

`import { PromptInputChoiceGroup } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputChoiceLabel

`import { PromptInputChoiceLabel } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputChoicePreview

Text to compare an option by (a short draft), under its button and in line with its label: outside the button, so it can hold links and a click on it picks nothing.

`import { PromptInputChoicePreview } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputDrawerContent

The body under the header: scrolls past `min(24rem, 40dvh)` and fades its last lines while more is below.

`import { PromptInputDrawerContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### PromptInputDrawerCount

Which of several it is ("1/3").

`import { PromptInputDrawerCount } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputDrawerDismiss

Dismisses what the drawer asks without an answer.

`import { PromptInputDrawerDismiss } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | The button's accessible name and tooltip ("Skip the question"). |

Also takes the props of: `react`.

### PromptInputDrawerHeader

The header row: the fold toggle across it, the dismiss button at its end.

`import { PromptInputDrawerHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputDrawerSummary

The question in one line, shown only while the body is folded.

`import { PromptInputDrawerSummary } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputDrawerText

The question itself, under the header.

`import { PromptInputDrawerText } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputDrawerTitle

What is asked about, in a word ("Zeitraum").

`import { PromptInputDrawerTitle } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputDrawerTrigger

Folds the body; holds the title, the folded summary and the count, then the chevron.

`import { PromptInputDrawerTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `expandLabel` (required) | `string` |  | The button's tooltip while the body is folded ("Show the question and its options"). |
| `collapseLabel` (required) | `string` |  | Its tooltip while the body shows ("Hide the question and its options"). |

Also takes the props of: `react`.

## PromptInputMenu

A list from behind the composer while its text keeps the focus — a slash-command or skill picker: a tray under the composer's frame, a listbox driven from the text field (`usePromptInputMenu`).

`import { PromptInputMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-promptinputmenu--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `onOpenChange` (required) | `(open: boolean) => void` |  | Called with false on a pointer press outside the menu and its composer. |
| `value` | `string` |  | The highlighted option's `value`; the first option while it names none. |
| `onValueChange` | `(value: string) => void` |  |  |

Also takes the props of: `react`.

### PromptInputMenuAnchor

Holds the composer, above the tray.

`import { PromptInputMenuAnchor } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputMenuContent

The tray, shown while the menu is open.

`import { PromptInputMenuContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | The list's accessible name ("Skills"). |
| `children` | `React.ReactNode` |  |  |

Also takes the props of: `react`.

### PromptInputMenuEmpty

Shown while the list has no option.

`import { PromptInputMenuEmpty } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputMenuGroup

A section of the list under a heading (the skills' source).

`import { PromptInputMenuGroup } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `heading` (required) | `React.ReactNode` |  |  |

Also takes the props of: `react`.

### PromptInputMenuItem

One option: label and description on a line.

`import { PromptInputMenuItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | Identifies the option; what `value` / `onValueChange` carry. |
| `onSelect` | `(value: string) => void` |  | Runs on click, ↵ or Tab. |
| `disabled` | `boolean` |  |  |

Also takes the props of: `react`.

### PromptInputMenuItemDescription

Cut to the line it has.

`import { PromptInputMenuItemDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputMenuItemLabel

`import { PromptInputMenuItemLabel } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## PromptSuggestions

Starter prompts beneath the composer (PromptInput) of an empty chat: a header (icon, headline, previous/next, optional close) over every suggestion in a single row (scrolling sideways, faded at the edges), each handing its text to `onSelect`.

`import { PromptSuggestions } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-promptsuggestions--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `suggestions` (required) | `readonly string[]` |  | The suggested prompts, shown as given. |
| `onSelect` (required) | `(suggestion: string) => void` |  | Called with the suggestion's text (trimmed). |
| `title` | `React.ReactNode` |  | Headline above the suggestions ("Vorschläge"); also names the list. |
| `titleIcon` | `React.ReactNode` |  | Icon before the headline. |
| `reserveSpace` | `boolean` |  | Keeps the component's space while there are no suggestions, without showing anything: for suggestions that arrive later (loaded, generated) or may not come at all, so the layout around it (a centred composer) is the same either way and does not move. |
| `loading` | `boolean` |  | The suggestions are still being loaded or generated. |
| `loadingLabel` | `string` |  | Announced to screen readers while the placeholders stand in ("Vorschläge werden geladen"). |
| `disabled` | `boolean` |  | Disables every suggestion (e.g. no sources to ask about yet). |
| `icon` | `React.ReactNode` |  | Leading icon inside each suggestion. |
| `revealDelay` | `number` | `0` | Milliseconds before the component fades in (0 = shown at once). |
| `dismissible` | `boolean` |  | Shows a close button in the header. |
| `onDismiss` | `() => void` |  |  |
| `previousLabel` | `string` | `"Previous"` |  |
| `nextLabel` | `string` | `"Next"` |  |
| `dismissLabel` | `string` | `"Close"` |  |

Also takes the props of: `react`.

## Reasoning

What a model thought before it answered, folded under a line that says how long it took.

`import { Reasoning } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-reasoning--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `defaultOpen` | `boolean` |  |  |
| `open` | `boolean` |  |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `isStreaming` | `boolean` | `false` |  |
| `duration` | `number` |  |  |

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### ReasoningContent

`import { ReasoningContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The reasoning text, rendered as given: a string or the consumer's own Markdown output. |

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### ReasoningTrigger

`import { ReasoningTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `getThinkingMessage` | `(isStreaming: boolean, duration?: number) => ReactNode` | `defaultGetThinkingMessage` |  |

Also takes the props of: `react`.

## Sources

The sources an answer was built from, folded under a line with their count.

`import { Sources } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-sources--docs)

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### Source

`import { Source } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `newTabLabel` | `string` | `"(öffnet in neuem Tab)"` | Visually hidden hint while the link opens a new tab. |

Also takes the props of: `react`.

### SourcesContent

`import { SourcesContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### SourcesTrigger

`import { SourcesTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `count` (required) | `number` |  |  |

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## Task

A piece of work an agent is doing: its title over the steps done so far, which fold away.

`import { Task } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-ai-task--docs)

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### TaskContent

`import { TaskContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### TaskItem

`import { TaskItem } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TaskItemFile

`import { TaskItemFile } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TaskTrigger

`import { TaskTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `string` |  |  |

Also takes the props of: `react`.
