<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Files

Props declared in the design system; see [the index](../components.md).

## AttachmentChip

A file chip: the type glyph or image thumbnail, the file name and a preview (`FilePreview` in a `HoverPreview`: it opens when the pointer rests on the chip, not while it passes over).

`import { AttachmentChip } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-attachmentchip--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `filename` (required) | `string` |  |  |
| `mediaType` | `string` |  |  |
| `url` | `string` |  | The file itself (blob:, data: or http(s)): an image's thumbnail and the preview. |
| `status` | `PromptInputAttachmentStatus`: `"error"`, `"uploading"` |  |  |
| `statusMessage` | `string` |  |  |
| `onRemove` | `() => void` |  | Shows the remove button (top right, on hover / focus). |
| `previewSide` | `"top" \| "bottom" \| "left" \| "right"`: `"top"`, `"right"`, `"bottom"`, `"left"` | `"top"` | Where the preview opens. |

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
| `asChild` | `boolean` |  |  |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "ghost-primary" \| "destructive" \| "destructive-outline" \| "success-outline" \| "primary-outline" \| "ghost-destructive" \| "dashed" \| "chip" \| "bare" \| "link"` |  |  |
| `size` | `"xs" \| "sm" \| "icon-sm" \| "icon-xs"` |  |  |

Also takes the props of: `react`.

### PromptInputAttachments

`import { PromptInputAttachments } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `(attachment: FileUIPart & { id: string }) => ReactNode` |  |  |

Also takes the props of: `react`.

### PromptInputBody

`import { PromptInputBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PromptInputButton

`import { PromptInputButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "ghost-primary" \| "destructive" \| "destructive-outline" \| "success-outline" \| "primary-outline" \| "ghost-destructive" \| "dashed" \| "chip" \| "bare" \| "link"` | `"ghost"` |  |
| `size` | `"xs" \| "sm" \| "icon-sm" \| "icon-xs"` |  |  |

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
| `asChild` | `boolean` |  |  |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "ghost-primary" \| "destructive" \| "destructive-outline" \| "success-outline" \| "primary-outline" \| "ghost-destructive" \| "dashed" \| "chip" \| "bare" \| "link"` |  |  |
| `size` | `"xs" \| "sm" \| "icon-sm" \| "icon-xs"` |  |  |
| `textareaRef` | `RefObject<HTMLTextAreaElement \| null>` |  |  |
| `onTranscriptionChange` | `(text: string) => void` |  |  |

Also takes the props of: `react`.

### PromptInputSubmit

`import { PromptInputSubmit } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "ghost-primary" \| "destructive" \| "destructive-outline" \| "success-outline" \| "primary-outline" \| "ghost-destructive" \| "dashed" \| "chip" \| "bare" \| "link"` | `"default"` |  |
| `size` | `"xs" \| "sm" \| "icon-sm" \| "icon-xs"` | `"icon-sm"` |  |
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

## FileDropzone

File drop target, and the window-wide "files are being dragged" signal that reveals it.

`import { FileDropzone } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-filedropzone--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `onFiles` | `(files: File[]) => void` |  | The dropped files (never empty). |
| `over` | `undefined` |  |  |
| `onDrop` | `never` |  |  |
| `dataType` | `string` |  | A drag type from inside the app (e.g. `application/x-jlu-library-file`) the zone also accepts; its data goes to `onData` instead of `onFiles`. |
| `onData` | `(data: string) => void` |  | The dropped `dataType` payload (`dataTransfer.getData(dataType)`). |
| `overTitle` | `React.ReactNode` |  | Main line while something hovers over the zone („Loslassen, um …"). |
| `title` (required) | `React.ReactNode` |  | Main line ("Dateien hier ablegen"). |
| `hint` | `React.ReactNode` |  | Second line (accepted types). |
| `icon` | `React.ReactNode` |  | Default: an upload cloud. |
| `onBrowse` | `() => void` |  | Makes the zone a button that opens a file picker (click, Enter, Space) — the keyboard path for a dropzone that stays on screen. |
| `variant` | `"surface" \| "translucent"` | `"surface"` | `surface` (default): the card surface, so an empty panel's dropzone stands out. |
| `layout` | `"stacked" \| "inline"`: `"inline"`, `"stacked"` | `"stacked"` | `stacked` (default): icon over title over hint, for a panel's drop area. |
| `size` | `"default" \| "lg" \| "compact"` | `"default"` | How roomy a `stacked` zone is. |
| `action` | `React.ReactNode` |  | A control under the title, usually a `Button` that opens the file picker. |
| `actionPlacement` | `"title" \| "end"` | `"title"` | Where the action stands (0.136.0). |
| `description` | `string` |  | A sentence under the title (0.136.0), before the hint: what else the user can do („oder klicke, …"). |

Also takes the props of: `react`.

## FilePreview

Fixed-size (160×192) preview of a file: the picture, the first PDF page (`PdfThumbnail`), the first lines of a text file (`text`), a custom body (`children`), or a file glyph — with a filetype badge bottom-left.

`import { FilePreview } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-filepreview--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `url` | `string` |  | Object/data/http URL of the file. |
| `mediaType` | `string` |  | MIME type, e.g. `image/png`, `application/pdf`. |
| `filename` | `string` | `""` | Used for the filetype badge (extension) and the image alt text. |
| `loading` | `boolean` | `false` | The file is still being fetched: a spinner instead of the glyph. |
| `text` | `string` |  | The start of a text file (plain text, Markdown, extracted document text), shown as a miniature page when there is no picture. |
| `badge` | `string` |  | Overrides the filetype badge (default: the extension, else the MIME subtype). |
| `children` | `React.ReactNode` |  | A custom body in place of the glyph — facts about something that is not a file, e.g. a synced feed or repository. |

Also takes the props of: `react`.

## ImageViewer

An image on the design system's surfaces: the toolbar zooms, fits, copies and goes full screen.

`import { ImageViewer } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-imageviewer--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `src` (required) | `string` |  | URL of the image (blob:, data: or same-origin http(s):). |
| `alt` (required) | `string` |  | The image's text alternative. |
| `labels` | `Partial<ImageViewerLabels>` |  |  |
| `toolbarEnd` | `React.ReactNode` |  | Extra toolbar controls before copy and fullscreen (e.g. a download link). |
| `toolbarStart` | `React.ReactNode` |  | Leads the toolbar, before the zoom controls (e.g. a preview's `PreviewBackLink`). |
| `onLoad` | `(size: { width: number; height: number }) => void` |  |  |
| `onError` | `() => void` |  |  |

Also takes the props of: `react`.

## LiveWaveform

A microphone's live level as bars on a canvas, static or scrolling (ElevenLabs UI `live-waveform`).

`import { LiveWaveform } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-livewaveform--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `active` | `boolean` | `false` |  |
| `processing` | `boolean` | `false` |  |
| `deviceId` | `string` |  |  |
| `barWidth` | `number` | `3` |  |
| `barHeight` | `number` | `4` |  |
| `barGap` | `number` | `1` |  |
| `barRadius` | `number` | `1.5` |  |
| `barColor` | `string` |  |  |
| `fadeEdges` | `boolean` | `true` |  |
| `fadeWidth` | `number` | `24` |  |
| `height` | `string \| number` | `64` |  |
| `sensitivity` | `number` | `1` |  |
| `smoothingTimeConstant` | `number` | `0.8` |  |
| `fftSize` | `number` | `256` |  |
| `historySize` | `number` | `60` |  |
| `updateRate` | `number` | `30` |  |
| `mode` | `"scrolling" \| "static"` | `"static"` |  |
| `onError` | `(error: Error) => void` |  |  |
| `onStreamReady` | `(stream: MediaStream) => void` |  |  |
| `onStreamEnd` | `() => void` |  |  |

Also takes the props of: `react`.

## PdfThumbnail

The first page of a PDF as a thumbnail, rendered with pdf.js into a `<canvas>` and fitted into a box like an `<img>` — the preview of a PDF source or attachment (JustRAG: `FilePreview`, the hover preview of a source).

`import { PdfThumbnail } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-pdfthumbnail--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `src` (required) | `string` |  | URL of the PDF (blob:, data: or http(s):). |
| `width` (required) | `number` |  | Box the page is fitted into, in CSS px. |
| `height` (required) | `number` |  |  |
| `onLoad` | `() => void` |  | Called once the page is on the canvas, or on failure. |
| `onError` | `(err: unknown) => void` |  |  |

Also takes the props of: `react`.

## PdfViewer

A PDF on the design system's surfaces, rendered with pdf.js page by page — not the browser's own viewer, which ignores the app's theme.

`import { PdfViewer } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-pdfviewer--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `src` (required) | `string` |  | URL of the PDF (blob:, data: or http(s):). |
| `initialPage` | `number` | `1` | 1-based page to scroll to once the document is laid out. |
| `highlights` | `PdfHighlight[]` |  | Passages to mark on the pages; without `page`, every page is searched. |
| `pages` | `number[]` |  | Only these pages (1-based), in document order; default every page. |
| `labels` | `Partial<PdfViewerLabels>` |  |  |
| `toolbarEnd` | `React.ReactNode` |  | Extra toolbar controls, right-aligned (e.g. a download button). |
| `toolbarStart` | `React.ReactNode` |  | Leads the toolbar, before the page controls (e.g. a preview's `PreviewBackLink`). |
| `onLoad` | `(pageCount: number) => void` |  |  |
| `onError` | `(err: unknown) => void` |  |  |
| `plain` | `boolean` | `false` | No grey canvas: the pages run edge to edge on the page colour, divided by a hairline instead of a grey gap (a preview window). |

Also takes the props of: `react`.

## PreviewDialog

The frame of a document preview: one dialog, one header band, the viewer below it.

`import { PreviewDialog } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-previewdialog--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `onClose` (required) | `() => void` |  |  |
| `open` | `boolean` | `true` | Default true; a caller that keeps the dialog mounted passes its open state. |
| `size` | `"document" \| "wide"` | `"document"` | `document` — a reading window (PDF, text, image), 900px wide and 85% high; `wide` — a table window, nearly the whole viewport. |
| `fullscreen` | `boolean` | `false` | `wide` only: the whole viewport, no frame. |
| `onEscapeKeyDown` | `(e: KeyboardEvent) => void` |  |  |
| `children` (required) | `React.ReactNode` |  | The viewer, on the page colour below the header band. |
| `footer` | `React.ReactNode` |  | The dialog's actions (a `DialogFooter`), below the body. |
| `toolbar` | `React.ReactNode` |  | Rows under the title that belong to the header band (sheet tabs, a search strip). |
| `icon` (required) | `LucideIcon` |  | The type glyph on the tile. |
| `title` (required) | `React.ReactNode` |  | The title, and the dialog's accessible name. |
| `titleTooltip` | `string` |  | A tooltip on the title (e.g. the raw file name behind a cleaned title). |
| `titleField` | `React.ReactNode` |  | An input in the title's place (a new document being named); `title` then names the dialog for assistive tech only. |
| `subtitle` (required) | `React.ReactNode` |  | One line under the title: format, size, "nur Lesen". |
| `actions` | `React.ReactNode` |  | Header actions on the close button's line (e.g. "In Confluence öffnen"). |
| `labels` | `Partial<PreviewLabels>` |  | The close button's label (read by `PreviewDialog`). |

### PreviewBackLink

The back link of a preview opened from a list, at the start of the subheader (a viewer's `toolbarStart`).

`import { PreviewBackLink } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `back` (required) | `PreviewBack` |  |  |
| `labels` | `Partial<BreadcrumbBackLabels>` |  |  |
| `className` | `string` |  |  |

### PreviewHeader

`import { PreviewHeader } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` (required) | `LucideIcon` |  | The type glyph on the tile. |
| `title` (required) | `React.ReactNode` |  | The title, and the dialog's accessible name. |
| `titleTooltip` | `string` |  | A tooltip on the title (e.g. the raw file name behind a cleaned title). |
| `titleField` | `React.ReactNode` |  | An input in the title's place (a new document being named); `title` then names the dialog for assistive tech only. |
| `subtitle` (required) | `React.ReactNode` |  | One line under the title: format, size, "nur Lesen". |
| `actions` | `React.ReactNode` |  | Header actions on the close button's line (e.g. "In Confluence öffnen"). |
| `labels` | `Partial<PreviewLabels>` |  | The close button's label (read by `PreviewDialog`). |

### PreviewHeaderBand

`import { PreviewHeaderBand } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `toolbar` | `React.ReactNode` |  | Rows under the title that belong to the header band (sheet tabs, a search strip). |
| `icon` (required) | `LucideIcon` |  | The type glyph on the tile. |
| `title` (required) | `React.ReactNode` |  | The title, and the dialog's accessible name. |
| `titleTooltip` | `string` |  | A tooltip on the title (e.g. the raw file name behind a cleaned title). |
| `titleField` | `React.ReactNode` |  | An input in the title's place (a new document being named); `title` then names the dialog for assistive tech only. |
| `subtitle` (required) | `React.ReactNode` |  | One line under the title: format, size, "nur Lesen". |
| `actions` | `React.ReactNode` |  | Header actions on the close button's line (e.g. "In Confluence öffnen"). |
| `labels` | `Partial<PreviewLabels>` |  | The close button's label (read by `PreviewDialog`). |

## WaveformPlayer

A waveform that is its own seek bar: play/pause, the waveform (pointer and keyboard), the time, bars in a stretch's colour where `stretches` are given (e.g. one colour per speaker), and a highlighted region.

`import { WaveformPlayer } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-waveformplayer--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `source` (required) | `Blob \| string \| null` |  | A local file or recording, or an audio URL; `null` shows an empty player. |
| `name` | `string` |  | Shown above the waveform and names the seek bar; for audio by URL its extension also tells whether it is decoded here (`decodesLocally`). |
| `icon` | `React.ReactNode` |  | Shown before the name on its line, e.g. the kind of source the audio came from. |
| `size` | `number` |  | Size in bytes, shown and checked against the decode limit; a blob's own size by default. |
| `knownDuration` | `number` |  | Seconds, for audio that names no duration of its own (recorded WebM); WebM is decoded here only with one (`decodesLocally`). |
| `waveform` | `DecodedWaveform \| null` |  | A waveform computed elsewhere, e.g. by a server for audio too large to decode here. |
| `maxDecodeBytes` | `number` | `DEFAULT_MAX_DECODE_BYTES` | The largest audio decoded for its waveform. |
| `stretches` | `readonly WaveformStretch[]` |  | Stretches of the audio drawn in their own colour (one per speaker turn, say). |
| `region` | `WaveformRegion \| null` |  |  |
| `onRegionChange` | `(region: WaveformRegion) => void` |  | Makes the `region` editable: two handles on its edges, dragged or moved by the arrow keys (1 s, Page Up/Down 10 s, Home/End to the bounds), each reporting the new region here; the play button then plays the region, and a line in the text colour marks where it plays (ki-chat's sample editor). |
| `timeline` | `WaveformTimeline` |  | Shows and seeks another time line than the audio's own; nothing is decoded then. |
| `compact` | `boolean` | `false` | Hides the line with name, size and time, for players that show them elsewhere. |
| `density` | `"default" \| "dense"` | `"default"` | `default`: the player on its own (a result page). |
| `trailing` | `React.ReactNode` |  | Shown after the waveform on its line, e.g. the row's actions; wraps below where narrow. |
| `below` | `React.ReactNode` |  | Shown under the waveform, exactly as wide as it (not under the play button), e.g. a region's start and end fields, as ki-chat's sample editor. |
| `onTimeUpdate` | `(seconds: number) => void` |  |  |
| `onPlayingChange` | `(playing: boolean) => void` |  |  |
| `onDuration` | `(seconds: number) => void` |  | The duration once known, from the media or the decoded waveform, and only after the media of the current source reported its metadata, so a seek waiting for it lands on that source. |
| `labels` | `Partial<WaveformPlayerLabels>` |  |  |
| `className` | `string` |  |  |

Also takes the props of: `react`.

## WaveformPlaylist

Several audio files as one: one waveform and one time line over all of them, in their order (ki-chat's transcript of several recordings).

`import { WaveformPlaylist } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-files-waveformplaylist--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `files` (required) | `readonly WaveformPlaylistFile[]` |  | The files, in the order they play; their times add up to one time line. |
| `name` | `string` |  | Names the whole (the seek bar's label, and the line above the waveform), e.g. a transcript's title. |
| `icon` | `React.ReactNode` |  | Shown before the name on its line, e.g. the kind of source the audio came from. |
| `className` | `string` |  |  |
| `onTimeUpdate` | `(seconds: number) => void` |  |  |
| `labels` | `Partial<WaveformPlayerLabels>` |  |  |
| `compact` | `boolean` |  | Hides the line with name, size and time, for players that show them elsewhere. |
| `density` | `"default" \| "dense"` |  | `default`: the player on its own (a result page). |
| `trailing` | `React.ReactNode` |  | Shown after the waveform on its line, e.g. the row's actions; wraps below where narrow. |
| `maxDecodeBytes` | `number` | `DEFAULT_MAX_DECODE_BYTES` | The largest audio decoded for its waveform. |
| `stretches` | `readonly WaveformStretch[]` |  | Stretches of the audio drawn in their own colour (one per speaker turn, say). |
| `below` | `React.ReactNode` |  | Shown under the waveform, exactly as wide as it (not under the play button), e.g. a region's start and end fields, as ki-chat's sample editor. |
| `onPlayingChange` | `(playing: boolean) => void` |  |  |

Also takes the props of: `react`.
