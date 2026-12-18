# Changelog archive

The hand-written changelog up to 0.137.0, moved here verbatim from `DESIGN_SYSTEM.md` §7. It is
history and is not edited. Later releases: the generated changelog (`DESIGN_SYSTEM.md` §7).

### Changelog
- **0.137.0** — **Lint rule `design-system/no-deprecated`; page „Deprecated APIs"** (additive).
  - Every `@deprecated` note names its version, what to use instead and its removal version, set
    by hand. Proposed removals: `PageHeader` `actions` in 0.145.0, the five others in 0.140.0.
  - The rule reports a deprecated export (imported, or through a namespace) and a deprecated
    prop of a design-system component. **Consumers** add `"design-system/no-deprecated": "error"`.
- **0.136.0** — **`LiveWaveform`, `Meter` exported; `Button size="control"`; `CardTitle size="sm"`; `DropdownMenuRadioItem indicator="check"`; `FileDropzone` `description`, `actionPlacement`; `InlineHint`; `Alert layout="strip"`; `Item size="compact"`; `CardStrip` muted hover; `IconTile` circle and halo; `TabsList variant="segmented"` looks like `SegmentedControl`** (JustRAG's recording card, Atlas#265; its transcription views).
  - **`LiveWaveform`** (new): ElevenLabs UI `live-waveform`, imported with `shadcn add` (https://raw.githubusercontent.com/elevenlabs/ui/main/apps/www/public/r/live-waveform.json; the registry host refuses the CLI). A microphone's live level as bars, static or scrolling; it opens the microphone itself while `active`. Allowed changes only: `cn` import, the rest line's token, German default names. **Fixes on top, their own commit:** a microphone granted after the waveform stopped or unmounted is stopped and never reported; a failed setup frees the microphone and its audio context, and `onStreamReady` fires only after the setup; a new callback from the caller no longer restarts the microphone; the idle fade is cancelled when a recording or processing starts and paints the empty state when it ends; a bar step of zero or less draws no bars instead of freezing the tab; the edge fade follows a changed `fadeWidth`; a switched microphone starts from empty bars and the old analyser stops drawing; the idle loop stops once the canvas is empty; `onError` is typed as the setup callback (the DOM handler is left out); a caller's `style` joins the `height` instead of replacing it; `fftSize` / `smoothingTimeConstant` apply to the open analyser instead of reopening the microphone; a capture the browser ends (a microphone unplugged) is freed and reported through `onStreamEnd`; an error thrown by `onStreamReady` is not reported as a microphone failure; the processing motion stops after 5 s, at once with reduced motion (WCAG 2.2.2); a mode switch drops the other mode's bars; the canvas is sized from its layout box, not a transformed one; a smaller `historySize` trims the history at once; a new capture does not blend in the previous one's bars; the audio is released before `onStreamEnd` is called; an error thrown by `onStreamReady` goes to `reportError`; a theme switch repaints a frozen frame; a stopped processing frame is laid out again on a resize; the edge mask is drawn at full opacity; a capture the browser ends clears the bars and the waveform is no longer named live (until the caller turns it off and on or switches the device); an audio context the browser created suspended is resumed at once, or on the user's next click or key press; the quietest bar is drawn at 0.7 opacity instead of 0.4 (3:1 against the card, DESIGN_SYSTEM §5); the canvas is laid out by CSS out of flow, so it no longer holds a shrinking row open; a failed setup is no longer named live; a suspended context is also retried on `pointerup` (touch and pen); `barColor` takes a token (`var(--color-error)`); the waveform is named live only once the microphone is connected (not while the permission prompt is open); processing shows also after a capture failed or ended while `active` stayed on. **Known limits:** a frozen processing frame (after its 5 s, or with reduced motion) is not repainted when `fadeWidth`, `fadeEdges`, `barHeight` or `barRadius` change; the canvas takes the wrapper's padding box, so padding on the component lets it spill (put padding on a parent); a settled waveform (processing frozen, capture ended while `active` stays on) still asks for animation frames; ending a capture, starting processing and switching `mode` in one render can freeze the old mode's levels into the processing frame; in `scrolling` mode the edge fade also fades the newest bar at the right edge (below 3:1 there), so a level meter passes `fadeEdges={false}`; the bars show the 1–9 kHz share of the spectrum (upstream's choice), so a deep hum reads quieter than it is — a level in numbers is `Meter` with an RMS value; starting or retrying a capture, or switching `deviceId`, while a frozen processing frame shows blanks it until a resize (it stays named „Audio wird verarbeitet“); with reduced motion, a recording that turns straight into processing freezes on the last live levels instead of the processing wave. The MIT notice ships in the registry licences. Stories `Components/Files/LiveWaveform`.
  - **`Button size="control"`** (new size): a row of controls with no field beside it — JustRAG's recording card (start or stop, the microphone picker). A fixed 44px (the touch target) with 14px medium text, so a bordered `outline` button is exactly as tall as a filled one; `default` has no fixed height (its border adds 2px) and `field` (50px, 16px) belongs next to a framed field. Story `Components/Actions/Button` › Control Row.
  - **`IconTile`**: `size="2xl"` (56px, 24px glyph — an empty state's emblem, „Noch keine Zusammenfassung") and `size="3xl"` (88px, 36px glyph), `shape="circle"` (`data-shape`) and `halo` (an 8px ring: the fill at 15 % on a solid tile — `primary`, `solid`, `accent` have a white glyph that would ring white on a white card — the glyph at 10 % on a light one; a shadow, so the tile needs 8px of space around it). A state's emblem in the middle of a card — JustRAG's running recording (the microphone). Additive: `square` without halo stays the default. Story `Components/Data Display/IconTile` › Emblem.
  - **`DropdownMenuRadioItem indicator="check"`** (new, opt-in): the chosen row ends in a 16px check instead of the 8px dot — the mark `Select`, `FilterMenu` and `ActionMenu` already use — for JustRAG's microphone picker (the Atlas proposal). `data-indicator` on the `ItemIndicator`; the dot stays the default, existing pickers are unchanged. Story `Components/Actions/DropdownMenu` › RadioCheck.
  - **`CardStrip tone="muted"`** (fix): the strip is the hover tone itself (`surface-container-low`), so a hovered `outline` or `ghost` control on it merged with it (JustRAG's template field „Mein Sitzungsprotokoll · Ändern“). Inside a muted strip `--color-hover` is now `hover-raised`, one step above, as the hover rule in `tokens.css` asks. Controls in muted strips hover a step darker; nothing else changes.
  - **`Item size="compact"`** (new, opt-in): `sm`'s spacing with a 14px title and a 12px description (every size sets `--item-title-size` / `--item-description-size`, which `ItemTitle` / `ItemDescription` read, so a nested row takes its own) — JustRAG's export documents in their 300px column. A DS addition to the imported shadcn `item`; `default` and `sm` unchanged. Story `Components/Data Display/Item` › Compact.
  - **`Alert layout="strip"`** (new, opt-in): a notice about everything a card shows, as a band across its top — JustRAG's „Beispielinhalt.“ over the export on an example transcript (the Atlas proposal). Edge to edge, the top corners the card's (inherited), a rule below in the tone (`border-b-info/40`, …), 24px side inset and 8px above and below (57px for two lines of text, 37px for one; an action `Button variant="ghost-primary" size="control"` keeps two lines at 57px, one line becomes 53px), the action beside the text while the text keeps at least 16rem, else under it at its stock size (the card's width decides, so a narrow card on a wide screen stacks too). Every layout's side inset is now `px-[var(--alert-inset,1rem)]` (still 16px), the strip sets the variable to 24px: one padding class from the bare `alertVariants`, also with `layout: null`. Story `Components/Feedback/Alert` › StripInCard.
  - **`InlineHint`** (new): an info icon beside muted text, no box — a quiet line of extra information under an area, as under JustRAG's transcription drop area (the Atlas proposal). `Alert` stays the box for a message that needs attention. Stories `Components/Feedback/InlineHint`.
  - **`FileDropzone` `description` and `actionPlacement="end"`** (new, opt-in): a sentence under the title (plain text, `data-slot="file-dropzone-description"`, `text-sm`, stacked only; under it the hint stays the smallest line, `text-xs` also in `lg`) and the action moved after all the text — title, description, hint close together (6px, `data-slot="file-dropzone-text"`), then the button — as in JustRAG's empty transcription page (the Atlas proposal). Default `title` keeps the button under the title. Story `Components/Files/FileDropzone` › ActionAtEnd.
  - **`CardTitle size="sm"`** (new, opt-in): 18px (`text-lg`, a snug line; the size a `CardBand` gives its title) for a card that names one section of a page — JustRAG's „Aufnahmen und Audiodateien“. The default 24px `headline-md` equals the page title on a desktop and exceeds it on a phone (`PageHeader` drops to 20px there). The title still wraps; `data-size` on the element. Existing cards are unchanged. Story `Components/Data Display/Card` › SectionTitle.
  - **`TabsList variant="segmented"`** (visual change): the same look as the default `SegmentedControl` — `surface-container-low` track with `p-0.5`/`gap-0.5` (was `surface-container-high`, `p-1`/`gap-1`), 32px segments with 14px text (was 12px `label-sm` with `py-2`), the active chip with `shadow-sm` and a hairline `outline-variant` ring (was `shadow-card`). A page with a tablist next to a value switch no longer shows two kinds of segmented control. Equal widths and the tablist semantics are unchanged; the strip is 36px tall instead of 40px.
  - **`Meter`**: The Hirael meter came with `SegmentedMeter` in 0.119.0 but stayed internal; a microphone's input level needs the plain meter (`role="meter"`), not `Progress` (`role="progressbar"`, work done). `Meter` and its parts and types are now public; its default value text and `MeterValue` are German („38,2 von 100“). `SegmentedMeter` keeps its own percentage text. Stories `Components/Feedback/Meter`.
- **0.135.1** — **`TokenInput` and `ComboboxInput` work in `FormControl`** (additive: both take `id`).
  - `FormControl`'s id replaced the one cmdk finds its input by, so moving the highlight took focus
    out of the field and into the list. Label, description and error are now wired as on `Input`.
- **0.135.0** — **`InfoHint`, popover `size="md"`, readable fourth chart colour** (additive). For
  JustRAG's chat context card (Atlas#369).
  - `InfoHint`: an info icon beside a title or label; the explanation opens in a dark tooltip on hover,
    focus, click and tap. `TooltipContent` takes `tone="dark"` (tokens `tooltip-dark`, `on-tooltip-dark`).
  - `PopoverContent` `size="md"`: 20rem, between the default and `lg`.
  - `PopoverTitle` is 14px semibold. It had no size, so an app's global `h2` rule enlarged it; a
    title without its own classes may change size.
  - `chart-4` is teal in both themes; the old gray was close to `chart-track` (1.1:1 light, 1.4:1 dark).
- **0.134.0** — **`A2uiView`: an agent's interface on design-system components; `Item variant="tinted"`** (additive). For
  JustRAG's question card (Atlas#363) and file card (Atlas#364).
  - `Item` `variant="tinted"`: a card in the accent's light tint, for one thing that stands out from the text around it.
  - Own entry `@ki4jlu/design-system/a2ui`: renders [A2UI](https://a2ui.org) v1.0 messages and hands the
    user's action back as A2UI's own message. `disabled` locks the controls and keeps the entries,
    `fallback` stands in for messages it cannot show.
  - Maps the spec's basic catalog: `Text` (plain text, no Markdown), `Column`, `Row`, `Button`,
    `TextField`, `ChoicePicker`, `Tabs`, and all its functions. A surface with another component is refused, as is a button whose label is no `Text`.
  - The React peer range starts at 19.2 (`useEffectEvent`).
  - New dependencies `@a2ui/react` and `@a2ui/web_core`, pinned: both need zod 3, which `npm audit`
    flags (GHSA-mrhx-c7xc-m3w5, oversized collections). Bound a surface's size before it gets here.
- **0.133.1** — **`inverse-primary` is readable in the dark theme** (no API change).
  - It kept its light blue there although `inverse-surface` turns light: 1.3:1. It is now the light
    theme's primary in the dark theme, for every accent. On a surface that stays dark in the dark
    theme use `text-primary`, not `text-inverse-primary`.
  - `tokens.css` says above each token what it is for; [TOKENS.md](./TOKENS.md) and Storybook's
    „Tokens" page are generated from it.
- **0.133.0** — **`ChainOfThoughtStep`: lifecycle statuses and per-step disclosure** (additive). For
  JustRAG's work log (Atlas#361).
  - `status` also takes `waiting` (amber icon), `failed` (red icon), `declined` and `stopped` (muted
    icon); exported as `ChainOfThoughtStepStatus`. The step carries `data-slot="chain-of-thought-step"`
    and `data-status`.
  - `collapsible`: the detail (children) folds under the label, which becomes a toggle with a
    chevron and an inset focus ring (the content column clips an outer ring); controlled with
    `open` / `onOpenChange` or uncontrolled with `defaultOpen`.
  - `appear` (default `true`): `false` skips the fade-in, so a list re-mounting rows it already
    showed moves only the new ones; the fade honours reduced motion.
- **0.132.0** — **Tooltip and `SwitchRow` label fixes** (no API change).
  - `TooltipContent` breaks a word longer than the line (`wrap-break-word`): an address ran out of
    the 288px hint.
  - `TitleTooltips` cuts a title after three lines with an ellipsis (`line-clamp-3` on the text, inside the padding), so a long chat
    title or address stays a hint; the full text stays in the name or description.
  - `SwitchRow`'s label gets a 16px line box (`leading-4`): `truncate` clipped it at label-sm's 12px
    leading and cut off the dots of „Ü". JustRAG's translator settings (Atlas#356).
- **0.131.0** — **`Pagination` and `FilterChips` count fixes** (no API change).
  - `PaginationContent` is an unstyled list (`m-0 list-none p-0`): a consumer that restores list
    markers over Preflight (JustRAG, for markdown) put a bullet and a 40px indent on the page row.
  - `PaginationLink` at the default `size="icon"` is a square, the size of the arrow links (32px on a
    phone, so seven pages and both arrows fit 375px; 40px from `sm`); the button's `icon` size is
    padding only, so a page number was narrower than its neighbours.
  - `FilterChips` `count` sits in a pill (neutral, primary-tinted on the active chip, text in `on-surface` for 4.5:1): bare
    „Februar 2026 2" read as a date. JustRAG's changelog month chips (Atlas#348).
- **0.130.0** — **`NoticeDialog` `details`** (additive). Content under the text, outside the
  dialog's description: a disclosure or another control there is reached as a control, not read out
  with the notice when the dialog opens. JustRAG's re-acceptance notice (Atlas#347).
- **0.129.0** — **⚠ `Table` rows are cards by default; `variant="grid"` for matrices.** A bare
  `<Table>` now draws every body row as its own outlined card (8px apart, a 3px start rule) under a
  plain header line. A role × rights matrix or a content table keeps the earlier look with
  `variant="grid"` — add it where a table reads across rows and down columns. `TableRow accent`
  (`error` | `warning`) colours a card's start rule; say the state in the row's text too.
  Additive: `Alert layout="row"` (a one-line notice with its action over a list),
  `SettingsSection.actions` (controls on the title row) and `.wide` (a narrow inset when maximized),
  `FilterMenu` `icon` optional and `showValue` („Sortieren: Name ▾"). JustRAG's admin topic overview
  (Atlas#333).
- **0.128.0** — **Clickable `Badge`, `Badge` `color`** (additive). `asChild` renders the badge on its
  child, as shadcn's badge: a `<button>` or `<a>` gets the pointer, a button's focus ring and a hover
  state layer (the text colour at 10 % over the fill, the same step for every tone; the text
  appearance underlines); a disabled button dims; a long label wraps inside the pill. `color` tints a
  filled badge in any colour (fill 18 %, text the colour at 45 % over on-surface, 4.5:1) and overrides `tone`. `design-system/no-raw-ui-elements` accepts a
  raw `<button>` directly inside `Badge`/`Button` with a literal `asChild`. For JustRAG's keyword and category chips in the
  source panel (Atlas#353). Stories `Badge` → `Clickable`, `CategoryColor`.
- **0.127.0** — **`SidebarItemStatus` `draft`** (additive): a `PencilLine` in the caution orange
  (`text-caution`) in place of the row's icon, default label „Entwurf nicht gesendet". For a chat
  whose composer holds unsent text (JustRAG's history, Atlas#330); the app shows it only when no
  other state is to report. On `SidebarCard` and `SidebarRailItem`.
- **0.126.0** — **Reading dialog, `DialogPager`, `ItemTrigger`, `Pagination`** (additive).
  - `Pagination`: shadcn/ui's `pagination`, imported (`https://ui.shadcn.com/r/styles/new-york-v4/pagination.json`),
    normalised to `lib/utils`, `button-variants` and German labels. JustRAG's changelog pages with it.
  - `DialogContent size="reading"`: 48rem for text to read (release notes), a 2.5rem inset on every
    side from `sm`. The inset is one variable, `--dialog-inset` (1.5rem by default, so other dialogs
    keep their look): the content's padding, the close button's offset and `DialogBody`'s bleed.
    `--dialog-close-inset` follows it (18px at the default inset, 34px in a reading dialog), so a
    toolbar aligned to the close button stays aligned. The
    title takes a page's headline type on the eyebrow's 24px line; the body starts a `stack-md` step
    below the header. `DialogContent` carries `data-size`.
  - `DialogPager`: previous / next buttons and the position between them, for a series in one dialog;
    in a `DialogEyebrow` after the `DialogTitle` (which then drops its close-button room), so title,
    pager and close share a line.
  - `DialogBody` fades content at its scroll edges (`useScrollFade`), and with `DialogFooter` may be a
    direct child of a `scrollable="body"` content.
  - `ItemTrigger`: an `Item`'s main action as its title, stretched over the row (`::after`), the row
    lit on hover like a chat in the history. The controls in `ItemMedia` and `ItemActions` and links in
    `ItemDescription` stay above it; the rest of media and actions (a tile, a time) clicks through to
    the row. Its focus ring is an outline, so it shows in forced colours.
    JustRAG's notifications page (Atlas#348).
- **0.125.0** — **`Grid cols="pair"`** (additive): at most two wide cards, as many as fit —
  `repeat(auto-fill, minmax(min(100%, max(28rem, 34%)), 1fr))`, so two tracks once each gets 28rem
  and one card across the whole width below that; `34%` caps it at two. By the container, not the
  viewport: `cols={2}` splits at `md` even when a shell's sidebar leaves two ~300px cards whose row
  of facts wraps (JustRAG's „Entdecken", Atlas#350). Story `Primitives/Grid → PairFillsToWidth`
  measures the tracks at 680, 960 and 1600px.
- **0.124.0** — **`ColorSwatch`, `Highlight` exported.**
  - **Rename: `SpeakerDot` → `ColorSwatch`.** The dot from 0.123.0 under a name independent of what
    its colour stands for (a speaker, a category). `SpeakerDot` and `SpeakerDotProps` stay as
    deprecated aliases of the same component; `data-slot` is now `color-swatch`.
  - **`Highlight` / `highlightVariants` exported.** Inline search, insert and delete marks with
    non-colour cues and screen-reader prefixes; the component was in the package since 0.109.0 but
    not exported.
- **0.123.0** — **The transcription page's parts** (JustRAG's transcription view, after ki-chat's transcript page, Atlas#265).
  - **`FileDropzone`** as a page's main drop area:
    - **`action`** (new): a control under the title, usually the `Button` that opens the file picker. With it the zone is not a button: a click on its empty area opens the picker for the pointer (`onBrowse`), a click on the action or another control inside is that control's own, and the action is the keyboard and screenreader path. Without `action` nothing changes: `onBrowse` still makes the zone the button. It is for the `stacked` layout: the `inline` zone (a toolbar row's 32px) leaves the action out and stays a button itself. A disabled action does not open the picker: the wrapper around it counts as the action's own area.
    - **`size`** (new): `default` (as before), `lg` (40px inset, 48px icon, 18px title, 14px hint) and `compact` (one wrapping row without the icon, for a zone that stays beside a queue).
  - **`Button variant="dashed"`** (new): the slot to add something into („+ Stimme hinzufügen“): a dashed frame on a quiet fill with a bold muted label; frame and label take the accent colour on hover. The call site gives it its width and height.
  - **`Button variant="chip"`** (new): one pick in a row of equal chips (the call site gives it `flex-1`): a thin frame that darkens on hover, a left-aligned bold muted label, the accent tint while `aria-pressed` (the chip being played).
  - **`Button variant="bare"`** (new): an icon alone with no fill, not even on hover, for a control that sits over another one (the pencil over a chip); muted, full strength on hover, the accent colour while `aria-pressed`.
  - **`SpeakerDot`** (new): a round dot in a speaker's colour, fading towards the surface colour (a lighter tone in the light theme), with a ring in the surface colour and a soft shadow when `raised` (JustRAG's „Sprecher anpassen“).
  - **`SpeakerColorPicker`** (new, + `SPEAKER_COLORS`, `isSpeakerColor`, `speakerColorVar`): a speaker's colour picked on its dot, which grows and darkens on hover and opens a 5×2 grid of ten colours (nine category hues + the JLU blue, new token `--color-speaker-brand` that no accent changes), stored as a key. The first component that grows on hover (`COMPONENT_GUIDELINES` → „Growing on hover“).
  - **`SkeletonCover`** (new, beside `Skeleton` / `SkeletonText`): a control as a skeleton in its own place and measures — the child stays, invisible and `inert`, and a `Skeleton` (`shape` `rounded` or `circle`) covers its box; off, the child shows as it is and keeps its state. For content being replaced (a form whose data load anew keeps its composition and height, only in grey, and changes once): JustRAG's „Analyse wiederholen“.
  - **`ChipGrid`** (new): equal short choices in a grid by its container's width (2, 3 or 5 columns), an `action` in a column of its own beside the first row; for the samples of a voice in JustRAG's „Sprecher anpassen“, which wrapped with the last row stretched.
  - **`ColorField`**: its grid is now the internal `SwatchGrid` it shares with `SpeakerColorPicker`; nothing changes for a consumer.
  - **`WaveformPlayer`**: the play button is a circle with a filled glyph; `density="dense"` for a list row (bold name, 11px size and time, 36px play button, 32px waveform); `onRegionChange` makes the `region` editable (two handles, keys, at least 1 s apart; play plays the region); `below` puts content under the waveform, as wide as it.
  - **`WaveformPlaylist`** (new): several audio files as one — one waveform and one time line over all of them in their order, each file's share as long as it is, a thin `outline-variant` line where one ends and the next begins, played through; seeks and the handle in the time line's seconds. Built on `WaveformPlayer`'s `timeline`, which takes `parts` for it (`WaveformTimelinePart`); `lib/waveform.ts` gains `joinPeaks` and `marks`.
  - **`CardStrip`** (new): a flush row of a card with a hairline (head, band, foot), in three tones and two sizes.
  - **`Eyebrow`** (new): the small capital label over a block, also as a heading (`asChild`).
  - **`NotchedInput`** (new): a field with its label in a gap of its top border (ki-chat's voice names).
  - **`InlineConfirm`** (new): a removal that asks in its own place (✕ / a filled red ✓, focus on ✕), for a removal a dialog would be too heavy for.
  - **`PlayingIndicator`** (new): „sounding now", a speaker whose arcs come in turn (`motion-safe` only, decorative).
  - **`Grid cols="aside-start"`** (new): the fixed column (`--grid-aside-width`, 18rem) before the content, stacked with it on top below `lg`.
  - **`InputGroup size="sm"`** (new): the small field of a dense editor (28px, no shadow, the control radius).
  - **`Button variant="success-outline"`** (new): a toggle whose work is done and kept (the speaker button once the names are saved).
  - **`SidebarCard`**: no `icon` → no icon slot; `activeTone="neutral"` — the open row grey with its title as it is.
  - **`Sortable`**: the click guard after a drop starts at `-Infinity`, so a click in the page's first 300 ms is no longer swallowed.
  - **Rule: a file refused on upload is a toast** (`COMPONENT_GUIDELINES.md`, `Alert` docs): one `toast.error` per choice, never an `Alert` over the drop area.
  - **Rule: growing on hover — only a colour dot** (`COMPONENT_GUIDELINES.md`): the one exception to „fill changes, size never" is `SpeakerColorPicker`'s dot; owner to accept.
- **0.122.0** — **`PageHeader` `home`, `AuthLayout` `links`** (JustRAG's legal pages and login, Atlas#336).
  - **`PageHeader` `home`** (new prop, type `PageHeaderHome`): a page outside the app shell (a legal page, signed in or out) gets the app's logo as a link home above its title (`logo`, `label`, `href`, optional `onClick` for client-side routing). The same link however the page was reached, so it names the app rather than the page the user came from. It replaces the back button that pages put into the deprecated `actions`. Story `Primitives/PageHeader` › With Home.
  - **`AuthLayout` `links`** (new prop, type `AuthLayoutLink`): the page's fixed bottom links (Impressum, Datenschutz, …) as small muted links spaced apart, each a real `<a href>` (`newTab`, `onClick` for client-side routing) (no „·" — it would start a wrapped line), in a `nav` (`linksLabel`, default „Rechtliches"); they wrap on a narrow screen. JustRAG's login footer was a hand-built row that ran out of a 390px screen. Story `Templates/AuthLayout` › Links On A Phone.
- **0.121.0** — **`PageToolbar` search slot, lint rule against header actions** (JustRAG's file library, Atlas#332).
  - **`PageToolbar` `search`** (new prop): a name search between the chips and the actions. The chips then keep the top row; wide, the search field (up to 20rem) starts the second row and the actions end it; narrow, the search field is a full line and the actions the line under it. Stories `Primitives/PageToolbar` › With Search, Narrow With Search.
  - **Lint rule `design-system/no-page-header-actions`** (new): `<PageHeader actions>` (deprecated since 0.107.0) is an error. A page that put its controls beside the title built its own toolbar row, and the file library's overflowed the viewport. Consumers enable the rule in their ESLint config.
- **0.120.0** — **Field placeholders stand apart from typed text in dark mode** (Atlas#1).
  - **`--color-placeholder`** (new token, utility `text-placeholder`): the placeholder colour of every field. Light is `gray-700` as before. Dark is the new palette step `gray-475` (`#7f848c`; was `gray-350`, 1.3:1 from typed text): 4.7:1 on the field surface, the darkest gray that keeps AA there, and 2.9:1 from the text. At contrast `more` it is not aliased to `on-surface`, so placeholder and value no longer look the same there, in both themes.
  - Used by `fieldVariants` (`Input`, `Textarea`, `Combobox`), `Select` (default trigger), `TokenInput`, `CommandInput`, `RichTextEditor` and `Editable` (input and empty preview). `placeholder-token.test` guards `src/components` against the muted text token on a placeholder. Consumers that style a placeholder by hand use `placeholder:text-placeholder`.
  - **Lint rule `design-system/no-masked-placeholder`** (new; owner decision): a placeholder of mask characters only (`••••••••`, `********`) is an error, on any element. It reads as a filled-in password. The `AuthLayout` login story no longer shows one. Consumers enable the rule in their ESLint config.
- **0.119.0** — **`ProgressRing`, `SegmentedMeter`, `LabeledSeparator`, settings levels on small screens** (JustRAG's agent chat, Atlas#302). `ProgressRing`: a determinate ring for a control, sizes `xs` to `lg`, an optional threshold tick. `SegmentedMeter` + `SegmentedMeterLegend`: the shares of a capacity with free space and an optional threshold. `LabeledSeparator`: a rule with a line of text or a ghost button on it. `SettingsDialog`: below `md` the section list and the section are separate levels.
- **0.118.0** — **`WaveformPlayer`, `Progress`, two variants** (JustRAG's transcription view, Atlas#265).
  - **`WaveformPlayer`** (new): the audio player — waveform as seek bar, coloured stretches per speaker, region, time line over several files, handle. Ported from JLU Campus. The pure parts (peaks, drawing, load bookkeeping) are `lib/waveform.ts`. Stories `Components/Files/WaveformPlayer`.
  - **`Progress`** (new): shadcn/ui `progress`, imported with `shadcn add` (https://ui.shadcn.com/r/styles/new-york-v4/progress.json) — a bar for a known share of work done, e.g. a file's upload. Only the allowed changes: `cn` from `../lib/utils`, `@radix-ui/react-progress` instead of the unified `radix-ui` package (new dependency), a doc comment. **Fixes on top, their own commit:** upstream never passed `value` to Radix, so the bar had no `aria-valuenow`, and it scaled the bar as a percentage whatever `max` was. Stories `Components/Feedback/Progress`.
  - **`Item variant="selected"`** and **`SegmentedControl variant="solid"`** (new variants, for JustRAG's Export tab as HAWKI shows it): the chosen row of a list of choices has a primary border and wash, and a switch between the views of a page is a white track with the chosen segment filled in the primary colour. Stories `Components/Data Display/Item` › Selected and `Components/Forms/SegmentedControl` › Solid.
- **0.117.0** — **Status dots instead of the running and unread glyphs** (JustRAG's chat history).
  - **`SidebarCard`** / **`SidebarRailItem`** `status`: `running` is a pulsing dot in the text colour (static under reduced motion), `unread` a dot in the accent colour. `attention` and `failed` keep their glyphs. In forced colours they draw in `CanvasText`: running as a ring, unread as a disc.
- **0.116.0** — **A row's work state replaces its icon** (JustRAG's chat history: background answers).
  - **`SidebarCard`** `status` (`running` | `attention` | `failed` | `unread`, type `SidebarItemStatus`) puts a glyph in the leading slot in place of the icon: a dashed circle in the accent colour (running, not animated), a question mark (waiting for the user), an alert mark in the error colour (failed), a check mark in the success colour (finished, not seen yet). The icon only shows while there is nothing to report. `statusLabel` is the row's accessible description. No tooltip and no row tint, unlike `busy`/`error`, which win over it. The trailing `indicator` stays.
  - **`SidebarRailItem`** takes the same `status`; its glyph replaces the icon child. Put the state into the `aria-label`.
- **0.115.1** — **Row menus no longer stick after a drag** (JustRAG's file library and chat history).
  - **`SidebarCard`** and the **`SidebarSection`** heading reveal their ⋯ on hover, an open menu or keyboard focus (`:focus-visible` on the row or inside it), no longer on any focus inside the row: a pressed or dragged row keeps focus, and its ⋯ stayed visible. Same rule as `TreeGrid`.
- **0.115.0** — **No press squish; inverse selection bar; joined selections; inline drop zone** (JustRAG's file library QA).
  - **No control shrinks on press**: `Button` and every other `active:scale-*` / `transition-all` press effect is gone (`no-press-squish.test` guards `src/components`). Consumers that used `active:scale-95` as a Button marker in tests need another one.
  - **`SelectionActionBar`**: the inverse surface (`bg-inverse-surface`, `text-inverse-on-surface`); its actions take the bar's colours.
  - **`TreeGridRow`**: adjacent selected rows join into one block (no rounded dents between them).
  - **`FileDropzone`**: `layout="inline"` and a controlled `over` (+ `onDrop`) for a drag the app runs itself. `FileDropzoneProps` is now a union: the own-drag form requires `onFiles` and takes no `onDrop`; the controlled form takes `over` and the controller's handlers.
- **0.114.0** — **One cell chip for every row** (JustRAG's file list: a file's and a synced source's Themen chip looked apart).
  - **`variant="chip"`** on **`TreeGridRowExpansionTrigger`** (fans out detail rows; a bare trigger) and on **`TreeGridCellButton`** (e.g. a `DropdownMenuTrigger`): the same pill with a trailing chevron that turns while its rows or menu are open (`data-expanded` / `aria-expanded`). `children` are the chip's content; the chevron comes with it (not with `asChild`).
- **0.113.0** — **`StatusIndicator`** (JustRAG's source details dialog).
  - **`StatusIndicator`** (new, `status-indicator.tsx`): the state of a row as a coloured dot (`tone` `success` | `warning` | `error` | `neutral`) or, with `busy`, a `Spinner` in the same fixed `size-4` slot, so the text beside it does not move when the row starts or stops working. Put it in a flex row, not an inline one (an inline row sits on the text baseline, which differs between a dot and a spinner). The dot is decorative; `busyLabel` names the spinner. Story `Components/Feedback/StatusIndicator`.
- **0.112.0** — **`TreeGrid` as a file list** (JustRAG's file library).
  - **`TreeGridTable`** has no frame any more: the list sits on the page and only the header's bottom rule separates it.
  - **`TreeGridHeaderCheckbox`** (new): selects or clears every row; the consumer derives `checked` from its `selectedItems`. Always visible.
  - **`TreeGridSortButton`** (new) and **`TreeGridHeaderCell` `sort`**: a sortable column's label with its direction arrow (`aria-sort` on the cell). The consumer sorts the rows. Both header controls are disabled with the root's `disabled`.
  - **`TreeGridRow` `selectOnClick`** (default `true`): `false` leaves selection to the checkbox, Space and modifier clicks, so a plain click on a leaf never ticks it. It turns off Base UI's whole click handling for that row, `expandOnClick` included: keep it on rows that expand.
  - **Row checkboxes show on demand**: on the row's hover or focus, when checked, and on every row once anything is selected (also while the selection is inside a collapsed folder).
  - **`TreeGridCellButton` `reveal="hover"`**: a row action (a „…" menu) hidden until the row is hovered or focused; it stays while its menu is open and always shows on touch screens.
  - **`FilterChips`** fades an edge that has more chips beyond it (`useScrollFade`) and scrolls the active chip into view when `value` changes.
- **0.111.0** — **The sharing panel's presentation moves into the design system** (JustRAG's topic and glossary members, review of the translator PR).
  - **`SharingMembers`**, **`SharingPending`**, **`SharingInviteLinks`**, **`SharingBulkAdd`** and **`SharingRoleSelect`** (new, `sharing.tsx`): members with a role, pending invites, invite links and adding by name. Data, requests and texts stay with the app (`labels`, German defaults).
- **0.110.0** — **A long text no longer pushes a board or a dialog off the screen** (JustRAG's translator and glossary dialog).
  - **`SplitBoardBody`** stops at the height its pane allows and the field scrolls inside it: half the viewport (never below 18rem, the field's minimum) side by side; stacked, the first pane (the source) 30% and the last (the result) 70% (`--split-board-body-max`, set by `SplitBoardPane`).
  - **`MarkdownField`** scrolls inside such a pane (its own `overflow-y-auto`, `min-h-0` on its wrappers) instead of growing past it, down to a caller's `min-h-*`.
  - **`DialogContent` `scrollable="body"`** and **`DialogBody`** (new): the header and the footer stay in view and only the body scrolls (a tab stop, at least 6rem; a short screen scrolls the whole dialog). The existing `scrollable` is unchanged.
  - **`InlineCitationCardTrigger` `asChild`**: the card opens from a button of your own, with the card's hover intent, pin on click or Enter, and ARIA (a settings card). A click its own handler cancels opens nothing.
- **0.109.0** — **Formatted markdown for a result board** (JustRAG's translator toggle „Formatierung").
  - **`Markdown`** (new): a markdown text shown formatted and read-only, safe for untrusted text (no HTML, no `javascript:` links, no images unless asked). New dependencies `react-markdown` and `remark-gfm`.
  - **`Markdown` `changes`**: a „show changes" diff on formatted text, with the `Highlight` marks of the translator's diff.
  - **`MarkdownField`** (new): the editable counterpart — write markdown, see it formatted, no toolbar. The markdown extensions `RichTextEditor` uses moved to `markdown-extensions.ts`, unchanged.
  - **`SplitBoardContent`** (new): the read-only counterpart of a pane's field, with its insets and height.
  - **`SwitchRow`** (new): icon, label and `Switch` as one row of a side panel; JustRAG's hand-built toggle row.
  - **Board text, plain and formatted alike**: `Markdown` and `MarkdownField` take the size's own line height, a blank line between paragraphs and the placeholder colour of a plain board field, so toggling formatting does not move the text.
- **0.108.0** — **List pages without hand-built parts** (JustRAG #172: notifications page, bell, announcement history).
  - **`PageLayout`** + **`PageSection`** (new template): the page column, `PageHeader`, `PageToolbar`, then the page's own content at the page rhythm — the frame of `GridLayout` for a page that is neither grid nor table (a feed, sections, a form). `PageSection`: a run under a small heading (the `GridLayout` group heading), its level the one under the page title. Stories `Templates/PageLayout`.
  - **`Item` `variant="highlight"`**, **`ItemGroup variant="card"`** (`itemGroupVariants`), **`ItemSkeleton`** (a loading row at the row's own measures). `ItemContent` may shrink (`min-w-0`), so a truncated title cuts; a `size="sm"` row sets its lines 2px apart (`--item-content-gap`; a `gap-*` on `ItemContent` still wins).
  - **`Empty` `size="sm"`** and **`PopoverContent` `size="lg"`**; every popover is now capped at the viewport width less 1rem a side.
  - **`Button`**: `variant="ghost-primary"` (a quiet action in the primary colour: a popover footer's „show all"); a `ghost` button with `aria-current="page"` takes the active tint.
  - **`ItemDescription`** fills its lines (`text-pretty`): `text-balance` broke a two-line description near the middle of a wide row.
  - **`FormControl`** points `aria-describedby` only at what is rendered (the error, else a `FormDescription`), never at a missing id.
  - **`ComboboxContent`** keeps its field's width (`max-w-none`) past the new popover cap.
- **0.107.1** — **`Badge` sizes its icons**: an icon placed directly in a badge without a `size-*` class is `1em` (the badge's text size, unless the icon sets its own font size) instead of the icon library's 24px, so a lock sits in the pill like its text. A nested `Spinner` keeps its `size`; an icon sized only by width/height attributes (lucide's `size` prop) now needs a `size-*` class. Story `Badge` → `IconSizedToText`.
- **0.107.0** — **One place for a page's controls.**
  - **`PageToolbar`** (new): the row under `PageHeader` — `filters` at the start, `actions` at the end, its own width decides (container query): wide, one line; below 42rem two rows, never three — the chips on top, the actions (toggles first) on one line under them, an icon + label `SegmentedControl` icons-only there. DOM order = visual order. `SegmentedControl` now carries `data-slot="segmented-control"` (a leading one goes to the start of the narrow line) and marks an icon + label segment's text `data-slot="segmented-control-label"`. If the actions cannot fit one line at all, it wraps instead of clipping. Taken out of `GridLayout`, which now renders it; its slots are `page-toolbar`, `page-toolbar-filters`, `page-toolbar-actions` (were `grid-layout-toolbar`, `-filters`, `-actions`). Stories `Primitives/PageToolbar`.
  - **Rule „Page header and toolbar"** (COMPONENT_GUIDELINES): a page header holds title and description only; filters and actions go into the `PageToolbar` under it. **`PageHeader` `actions` is deprecated** (still rendered); `TableLayout` / `SectionedGridLayout` keep theirs until they get a toolbar slot.
  - **`FilterChips` scrolls without a visible scrollbar** (`scrollbar-width: none` inline, `::-webkit-scrollbar` hidden): a bar under one line of chips read as a stray line.
  - **`PopoverFooter` in a sectioned popover** (`padding="none"`): one bar under a hairline whose actions fill it edge to edge — 40px, square, no press shrink, the focus ring inside. Was a 4px inset around a default-height button.
- **0.106.0** — **`SubViewHeader`**: `BreadcrumbBack` above a sub-view's title and description as one part, so an app no longer builds it from a back link and a heading (JustRAG's users panel and password form). Story `Primitives/SubViewHeader`.
- **0.105.0** — **The notification inbox's pieces** (JustRAG's notification bell and page no longer build them).
  - **`Empty`**: shadcn/ui's empty state, imported with `shadcn add` and normalised. Stories `Components/Feedback/Empty`.
  - **Popover sections**: `PopoverHeader`/`PopoverTitle`/`PopoverDescription` (shadcn) and `PopoverAction`/`PopoverBody`/`PopoverFooter` (DS); `PopoverContent padding="none"` lays them out edge to edge with a scrolling body capped at the available height. Story `Popover` → `Sectioned`.
  - **`Item` as a button**: an `Item asChild` around a `<button>` fills its row, aligns left and gets the link row's hover.
  - **`CountBadge` without children**: the badge stands on its own in the line (no corner offset, no ring), for an unread dot in a row.
  - **`Button size="icon-sm"`**: shadcn's 32px icon button with a 16px icon.
- **0.104.0** — **The translator UI's pieces** (moved out of JustRAG's `web/`, review of JustRAG#147). `IconAction`, `CopyButton`, `OutputField`, `FloatingToolbar`, `SplitBoard` and `PersonList` are the DS's own: no registry has them (shadcn/ui, AI Elements and ReUI searched).
  - **`DropdownMenuRadioGroup` / `DropdownMenuRadioItem`**: a one-of-many choice in a `DropdownMenu` (a language picker). shadcn's contract (`value` / `onValueChange` on the group, `value` on the item); Radix sets `role="menuitemradio"` and `aria-checked`. DS look: the DS row, the chosen row primary and medium, ending in a dot; choosing closes the menu and returns focus to the trigger. Story `DropdownMenu` → `RadioChoice`. Replaces the hand-set `role="menuitemradio"` on `DropdownMenuItem` in an app.
  - **`IconAction`**: an icon button with its name as a tooltip; `label` is the accessible name, `tooltip` / `tooltipOpen` adjust the hint, `Button` props pass through.
  - **`CopyButton`**: copies a text and confirms with the tooltip „Kopiert!“ and a polite live region; `whenEmpty`, `labels`, `confirmDuration`, `onCopied`, `onCopyError`. Stories `Components/Actions/CopyButton`.
  - **`OutputField`**: an `<output>` framed like a `Textarea`, a polite live region with `pending` → `aria-busy`; the shared `fieldVariants`. Story `Components/Forms/OutputField`.
  - **`FloatingToolbar`** / **`FloatingToolbarSeparator`**: a `role="toolbar"` anchored to an element or any `getBoundingClientRect` object, on the Radix Popover the DS already uses; Escape, outside click, collision flipping and scroll-following from the Popover; APG arrow-key model between its actions. Stories `Components/Overlays/FloatingToolbar`.
  - **`Grid cols="aside"`**: a main column and a fixed side column: the content takes the rest, the side column is `--grid-aside-width` (18rem), both stack below `lg`, the cells keep their own height. A page with settings beside a board no longer needs a grid ladder of its own.
  - **`DialogContent` `size` and `scrollable`**: `size` names the dialog's width (`md` default, `lg`, `xl`); `scrollable` keeps a tall dialog inside the viewport and scrolls its content, with one shrinkable column so a long unbreakable word does not widen it. Existing dialogs are unchanged (`md`, not scrollable).
  - **`SplitBoard`**: the two-pane frame of a source and its result (a translator, a diff), with its pane, body, corner and footer parts and the field inset. Stacked below 42rem of the board's own width, side by side with a vertical hairline from there. Stories `Components/Layout/SplitBoard`.
  - **`PersonList` / `PersonRow`**: the framed list of people and its row (avatar, name over @username, controls on the end side), for a member list or a user list. Stories `Components/Data Display/PersonList`.
- **0.103.0** — **A place for the column's own controls, and `CountBadge`** (JustRAG's notification bell).
  - **`SidePanel.headerActions` / `AppShellPanel.headerActions` / `AppShellLayout.sidebarHeaderActions`**: one or two icon buttons beside the toggle in the left column's header row; in the collapsed rail directly under the expand button; in the narrow drawer beside its close button. Under a native title bar the column's floor grows by the actions (`TITLEBAR_HEADER_ACTIONS_WIDTH`, 42px). In the rail they take a row of their own, so the icon strip starts one row lower than the expanded nav — the one documented exception to the rail mirroring the expanded rows.
  - **`CountBadge`**: an unread count (or a dot) over an icon's corner, "99+" above 99.
  - **`FilterChipsOption.count`**: a muted count after a chip's label.
- **0.102.0** — **In-app drags onto `FileDropzone`.**
  - **`FileDropzone`**: `dataType` + `onData` accept one kind of in-app drag (an item dragged from a list, e.g. a library file) beside OS files; `overTitle` replaces the title while something hovers over the zone.
  - **`useWindowFileDrag(enabled, types)`**: a second argument lists the drag types that count (default `["Files"]`), so a dropzone can appear for an in-app drag too.
- **0.101.0** — **`FileTile`, `SelectionActionBar`, `Grid cols="tiles"`** (the „Raster" and batch actions of JustRAG's Dateien view).
  - **`FileTile`**: a file as a portrait 5:6 tile — picture, text page or large type badge, skeleton while loading, marks in the corner, optional selection checkbox.
  - **`SelectionActionBar`**: the floating bar of a selection — count, batch actions, clear; a status that announces 0 → n and back, focus return when it disappears.
  - **`Grid cols="tiles"`**: `auto`'s fill-what-fits columns at 9.5rem, for small tiles.
  - **Stories:** `Components/Data Display/FileTile` › `Raster`.
- **0.100.0** — **`TreeGrid`: a hierarchical table with treegrid keyboard and semantics.**
  - **`TreeGrid` and its parts** (see the component table), on Base UI's `TreeGrid`, which Base UI hasn't released yet (mui/base-ui#6212). It is **vendored** in `src/vendor/base-ui` from the PR's commit `12c3610`, adapted to the released 1.9 (changes marked `// JLU:`), with Base UI's own 1,255 Tree/TreeGrid tests running on the copy as the vitest project `vendor` (`npm test` runs it). The MIT notice ships at `dist/vendor/base-ui/LICENSE`. Once Base UI releases it, the copy goes and the parts import the package.
  - **⚠ `@base-ui/react` is pinned to the patch range `~1.9.0`** (was `^1.9.0`): the copy imports Base UI internals, which are exported but not semver-covered. An app whose own Base UI resolves outside 1.9.x installs a separate copy; that copy's `DirectionProvider` then doesn't reach the grid.
  - Known limit: a grid with row checkboxes must not sit inside `Field.Item` or a `CheckboxGroup` (1.9 exports neither context, so the checkbox can't be isolated from them). `Field.Root` is fine.
  - **Stories:** `Components/Lists & Filters/Tree Grid` › `Dateien` (JustRAG's file list: folders expand, a file's linked Themen fan out from its chip).
- **0.99.1** — **A card fact copies as one line.**
  - **Fix: `CardMetaItem`** was a flex row, so Chromium copied label and value as two lines („Genutzt\nvor 2 Stunden"). It is one line of text now: the icon floats at the line's start, label and value are inline, and each brings a real space before it (the browser drops the one at the line's start; a space of the caller's own collapses into it), so it holds in either order and through fragments or wrapping components. Copying or reading it aloud gives „Genutzt vor 2 Stunden". **Changed:** the ellipsis cuts the whole line rather than the value alone; the label at its start stays whole. Story `Components/Data Display/Card` › HairlineMetaItems.
- **0.99.0** — **Card facts as items.**
  - **`CardMetaList`, `CardMetaItem`, `CardMetaLabel`, `CardMetaValue`:** one fact per item — a 16px icon (a direct `svg` child), a muted label that keeps its width, a semibold value in one line, cut with an ellipsis. A `CardMetaList` stacks them (a topic card's meta block); in a `CardMeta` they sit side by side. `CardMetaItem tone="primary"` puts icon and value in the primary colour, the label stays muted. Composed like shadcn's `Item`; JustRAG's topic cards drew this row by hand.
  - **Stories:** `Card` `HairlineMetaItems` (role line, a value cut short, items in a row); `Hairline` uses the parts.
- **0.98.0** — **Toasts are Sonner; the shell's floating messages sit above everything.**
  - **⚠ Breaking: the Radix `Toast` family is gone** — `Toast`, `ToastProvider`, `ToastViewport`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, `ToastProps`, `TOAST_DURATIONS`, `ToastVariant` — and with it `@radix-ui/react-toast`. In its place the shadcn `sonner` component, normalised: **`Toaster`** (mount once) and **`toast()`**. No consumer shipped the old family.
  - **`Toaster`:** top right under the shell's bar, 24rem, full width on a phone, `z-100`. A macOS-style pile — newest in front, hover or focus opens it into a list and pauses the timers, swipe to dismiss. The `Alert` look per type, DS icons, German labels. **Every toast raised through the DS `toast` shows when it was raised** at the end of its title row — `14:32` today, `25.11., 14:32` once it is from another day (`<time>`, formatted for `<html lang>`); the DS `toast` stamps it, an update by `id` restamps it. Announcements are polite, errors too.
  - **`AppShell` `status`: fixed to the viewport, at `z-100`.** Portaled to `<body>`, so it sits at the same place on every view and nothing in the app covers it — not the floating sources card (`z-20`, which covered it before), an overlaid column (`z-30`) or a dialog (`z-50`). `top` and `bottom-end` keep their own layer, measured against the main area's edges and rendered once the page has hydrated (the server renders none, so hydration matches). **`top-end` is a toast that does not time out** in the app's `Toaster` (it needs one mounted), updated in place while `status` changes. The shell publishes its bar's bottom edge as `--toast-stack-top` on `<html>`.
  - **`AlertTitle time`:** the shell's floating cards (update card, system notice) show their creation time like the toasts they pile with — at the end of the title row, the same format (`lib/created-time.tsx`, shared with the `toast` stamp). In a banner or pill it follows the title on its line. The time is set apart by size and weight, not by fading: in the message's full text colour, as a dimmed one fell under 4.5:1 on the warning and info surfaces. Screen readers hear the full date and time, which does not change at midnight, so a live alert or the toaster is not announced again; the text is left out of the server render (hydration matches) and follows `<html lang>`. Only with an `AlertTitle`.
  - **Visual: `Alert layout="toast"` loses its tinted border.** The frame (`border-<tone>/40`) set the shell's cards apart from the toasts they now pile with; the border stays transparent — the frame in forced-colours mode only. `layout="pill"` keeps its frame.
  - **`Dialog`, `SettingsDialog`:** a press on a toast or on `AppShell`'s status layer no longer counts as outside the dialog — closing one keeps the dialog open (`lib/toast-outside.ts`).
  - **Stories:** `AppShellLayout` `WithSystemStatus*` check the message's place in the viewport, over the sources card, a side panel and a dialog; `WithSystemStatusAndToasts` the pile and the open list; `ToastOverDialog` that a toast can be closed over a dialog without closing it.
- **0.97.0** — **`ChatStage` holds its axis at the edges; `FormLayout` is removed.**
  - **⚠ Breaking: `FormLayout` (`FormLayoutProps`) is gone.** No consumer used it; the DS keeps only layouts JustRAG uses. A form page is `Container size="reading"` with a `PageHeader` and the DS fields.
  - **`ChatStage`: a floor under `--chat-room`** (half the stage). The shell measures the card's inset against the whole main area; a stage narrower than that (a pane, a preview) subtracted more than it had, its column collapsed to nothing and the composer left the stage. Where the stage fills the main area beside the card the floor never applies: the shell only places the card there while the room beside it is at least twice the card, which is more than half the main area for any card wider than 1rem.
  - **`ChatStage`: symmetric scrollbar gutters at every width.** Below `md` the transcript's gutter was one-sided, so a scrollbar that takes space moved the transcript off the composer's axis by half its width. An overlay scrollbar (phones) takes none, so nothing changes there.
  - **Stories:** `ChatStage` `BesideTheCard` now checks in the browser that header row, transcript, composer, disclaimer and the jump button share one centre inside the stage; `NarrowBesideTheCard` covers the narrow stage.
- **0.96.0** — **`ChatStage` owns the chat column's geometry; `ChatLayout` is `WidgetChatLayout`.**
  - **⚠ Breaking: `ChatLayout` → `WidgetChatLayout`** (`WidgetChatLayoutProps`, story "Templates/WidgetChatLayout"). It is the card-framed chat of an embedded widget, not the full-page chat — that is `ChatStage`. No alias: update the import.
  - **`ChatStage` works the column out itself.** Width (the `width` cap), the start page's 42rem box while `empty`, the inset (2rem, 0.75rem below `md`) and the centre axis that keeps clear of the shell's open card: `--chat-axis-shift` is computed from `--app-shell-bubble-inset` with `cqw` against the stage, clamped so the column never leaves the stage. Consumers no longer set `--chat-axis-shift` or size the column in their own CSS. `composer`, `footer`, `header` and `MessageScrollerButton` sit on the axis by themselves.
  - **`ChatStageColumn`** (`ChatStageColumnProps`, `asChild`, `data-slot="chat-stage-column"`): puts the transcript (`<ChatStageColumn asChild><MessageScrollerContent>`) or the empty state on the stage's box and axis.
  - **`align`** (`center` default | `start`): `start` keeps an empty chat at the top, so content that grows (an editor opening under a title) grows downwards. Without a `composer` the footer still stays at the bottom.
  - **The footer (disclaimer) shares the column's box and axis** and always reserves two lines, so the composer does not move when the text wraps at another width. Before, it had its own 60rem box and could drift off the column's centre. Copy that needs three lines (a long disclaimer on a phone) still grows it.
  - **Stories:** `ChatStage` `EmptyAtTop` and `BesideTheCard` (replaces `ShiftedAxis`); `AppShellLayout` `TopicChatBesideSources` and `TopicStartBesideSources` check in the browser that column, composer and footer share one centre beside the open card and centre again once it closes.
- **0.95.0** — **`PdfViewer` marks a cited passage and can show only the cited page.**
  - **`highlights`** (`PdfHighlight[]`: `text`, optional `page`): each passage is looked up in the page's pdf.js text content and drawn as a mark over the bitmap, in percent of the page (zoom keeps it). The lookup (`lib/pdf-text-match`, internal) compares a folded form — no whitespace, hyphens, dashes or Markdown marks, NFKC, lower case — so spacing by position, line-end hyphenation and an extracted passage's Markdown do not stop it. A passage not on the page whole is retried sentence by sentence (16 folded characters at least), and a sentence that breaks across pages marks each page's part. The first mark on the start page is scrolled into view. Upright text only: rotated text and scans (no text layer) get no mark.
  - **`pages`**: only these pages (1-based), in document order. The counter keeps the document's numbering. One page on show reads as a plain label (`labels.pageSingle`, „Seite 2 von 25") with no stepping; several step through those pages only.
  - **The page counter is a field** (`Input`, `data-slot="pdf-viewer-page-field"`, `labels.goToPage`, `labels.ofTotal` „/ 25"): type a page, Enter jumps to it if it is on show; Escape and leaving the field drop the input. A dialog around the viewer should not close on an Escape from this field (JustRAG's preview checks the `data-slot`). The position is still announced (`labels.pageOf`, live).
  - **Token `--color-highlight`** (`bg-highlight`, amber-200): a text marker's yellow over content that stays light in both themes, used with `mix-blend-multiply`. Deliberately not switched for dark, like `code-surface`: the page under it is white.
- **0.94.0** — **The frame's shrinking rules weigh neighbours, not pixels; `ChatStage` owns the chat width.**
  - **The rules are one pure function.** `app-shell-frame.ts` (internal): `frameLayout()` decides every width and mode of the desktop row from its inputs, and `cardStep()` is the one state the rules keep — whether the frame closed the card and owes it back. Both are tested as tables (`app-shell-frame.test.ts`); `AppShell` measures, calls them, and renders the result.
  - **`AppShell`: no fixed width for the main area.** Every rule now compares the main area with what competes with it, so the rules hold at any frame size and aspect ratio. The side panel stops growing where the main area would be narrower than the expanded left column. The left column folds to its rail while the main area beside it would be narrower than the side panel (the consumer's `isOpen` is untouched). The floating card stands beside the page only while the page beside it is at least twice the card and as wide as a side panel. While the left column is folded for the panel, the card only lies over the page. The 360px main-area minimum is gone.
  - **`AppShell`: the left column's handle stops before the fold** while a side panel is shown, so dragging the column wider never folds it mid-drag. The fit decision counts the card's gap at the page's real root font size, as the published inset does.
  - **`AppShellPanel.content` / `collapsedPreview` may be functions** of `{ inRail }` (`AppShellPanelSlot`, `AppShellPanelState`): whether the frame shows the column as its rail, which differs from `isOpen` while the frame folds it. `AppShellLayout` routes its nav with it, so a folded column's rail keeps the nav icons.
  - **`ResizeHandle`: a drag follows bounds that move during it.** When the left column folds mid-drag, the side panel's handle keeps going up to the new maximum in the same gesture.
  - **`AppShell`: a folded column expanded by hand lies over the page.** While the frame has no room for the left column beside a side panel, expanding it by hand opens it as a drawer over the page; the row keeps its rail, the page and the panel keep their widths. Escape (unless a dialog in it takes it), a press or focus anywhere else in the frame closes it; the focus goes in when it opens and back to the rail's toggle after Escape. A maximised panel keeps a folded column folded, except under a native title bar, where the column's toggle would sit in the covered page bar. Before, the column pushed the page down to a few pixels and its bar spilled over the panel.
  - **`AppShell`: the card comes back.** A card the frame closed opens again (`onOpenChange(true)`) once the room is back. A card the user opened or closed in between stays as the user left it. The frame works the side panel's width out as it shows it in the same render, so a folding left column no longer lets the card flash open.
  - **`ChatStage` `width`** (`comfortable` | `wide` | `full`, `ChatStageWidth`): the user's chat width, a cap only — 60rem, 80rem, or none. Below the cap the column fills the stage. The stage is now a size container and publishes `--chat-column-width`, `--chat-room` (exactly what the shell's card leaves beside it) and `--chat-clear` for its content; below `md` the whole stage. They are `cqw` lengths that resolve against the nearest size container, so no other inline-size container may stand between the stage and the boxes that read them. JustRAG kept this in its own CSS as an 80% / 90% share, which left margins on narrow screens.
- **0.93.0** — **Template `GridLayout`** (additive). A page that is one grid of cards or one list of rows — the overview of a user's items, which JustRAG built itself (`TopicGridPage.tsx`). `PageHeader`, a toolbar row (`filters` at the start, `toolbarActions` at the end), then the cells: `view="cards"` fills as many columns as fit (`Grid cols="auto"`, `uniformRows` for one row height), `view="list"` is one column under `listHeader`. `groups` split the cells under small headings („Favoriten" / „Weitere Themen") that show only while two or more groups have cells; `emptyState` replaces the grid when there is none; `renderGroup` wraps each grid (e.g. `SortableGroup` for drag reordering). Each cell needs a `key`. Unlike `SectionedGridLayout` nothing opens or closes. Stories `Templates/GridLayout` (Cards, NarrowToolbar, List, WithFavorites, OneGroupNoHeadings, Empty, TopicCards) with a topic-card fixture built from DS parts — the hairline accent card — and the favourites row in the default stories; MDX page. **Fix: `--font-sans` is defined** (`var(--font-body-base)`, Inter). `CardBand` sets `font-sans` on the card title and `Kbd` uses it too; with no `--font-sans` in the tokens, Tailwind fell back to its system stack, so a card title in a band rendered in `ui-sans-serif` instead of Inter — measured in Storybook during the typography audit. JustRAG sets `--font-sans` in its own `index.css`, so nothing changes there. `Components/Data Display/Card → Hairline` checks the title's face against `--font-body-base`. With it:
  - **Storybook: Markdown tables in the MDX pages render as tables.** Without GitHub-flavoured Markdown the MDX compiler left every table („Slots & Props", „When to use it", the context tables) as a paragraph of pipes. `.storybook/main.ts` passes `remark-gfm` (new dev dependency, 4.0.1) to `@storybook/addon-docs`.
  - **Docs: a page for `Card`.** When to use it and when not, the hairline card (band, rule, one item on it, the one-line title), accent edge and rows, clickable cards, contrast and reduced colours, the exported helpers, accessibility (a card title is not a heading).
  - **Storybook: examples on a Docs page are as tall as their content.** Every component story's canvas had `min-h-screen`, so on a Docs page each inline example was a screen high (`Button`'s page six screens of mostly empty canvas). The padded canvas now fills the screen only on the story's own page.
  - **Storybook: documentation pages for the most used components.** `Alert`, `Badge`, `Input`, `Dialog`, `Select` and `ActionMenu` get an MDX page instead of the generated one: import and a minimal example, when to use it and what to use instead, the states, accessibility notes. New story `Components/Overlays/Dialog → Form` (named by its title, focus in the first field, back to the opener on Escape).
  - **Storybook: `Foundations/Utilities and hooks`.** One page for the exports with no look of their own: the PDF setup an app must do at start (`setPdfWorkerSrc`, `preloadPdfjs`), `cn` and the `*Variants` class exports, the colour helpers (`cardAccentStyle`, `categoryColor`, `legibleColor`, `onColor`, …) and the hooks (`usePersistedWidth`, `useWindowFileDrag`, `useSidebarCollapsed`, `useScrollFade`, `usePdfPreviewImage`, …).
  - **Storybook: `Foundations/Icons`.** Where icons come from (lucide, no wrapper), the sizes the components set (20 / 18 / 16px, measured in the browser by the page's own stories, so a component that changes its icon size fails them) and the ones the call site passes (`Button`, `MenuItem`, `Badge`), colour from the text, naming for screen readers; the dictionary — every icon in use and what it means, drawn and grouped (actions, composer, sidebar sections and rows, the main navigation's pages, navigation and panels, status, sources and files, an answer's steps, charts, text formatting, people and roles, settings and admin), with the number of JustRAG files using it; a unit test fails on an icon in use without a row (`src/docs/icon-dictionary.ts`); and an inventory of every icon in use — what the DS components draw (read from their source) and what JustRAG imports, aliases resolved to one glyph (`src/docs/icon-usage.json` and a registry of just those glyphs, written by `node scripts/icon-usage.mjs [JustRAG]`; a unit test fails when the components' icons and the file drift apart). COMPONENT_GUIDELINES' Button example no longer uses an `Icon` component that does not exist.
  - **Storybook: the remaining story gaps of the Storybook review.** New stories: `Files/PdfThumbnail` (the fitted first page, a file pdf.js cannot read, `renderPdfFirstPage` ahead of time), `Navigation/SidebarScrollArea` (edge fades while scrolling, the scrollbar gutter), `Lists & Filters/Command` (the list inside `PromptInputCommand`: filtering, groups, empty state). Added: `Combobox → ServerMode` (JustRAG's search: `shouldFilter={false}`, `ComboboxLoading` while the answer is pending, content hits shown as sent), `DropdownMenu → HelpSubmenu` (JustRAG's user menu with the „Hilfe" submenu), `ContextMenu → RatingChecks` (the message rating as checkbox items).
  - **Storybook: the template stories show JustRAG's features, as generic templates.** Sample content comes from JustRAG, the DS's consumer; story names and docs describe the template. `AppShellLayout`'s overview navigation is „Suchen", „Mein Wissen", „Geteiltes Wissen", „Entdecken"; `Overview` runs without a chrome bar (`bar={false}`) with `GridLayout` as its page — the favourites row of hairline accent cards — instead of `SectionedGridLayout`'s demo. The mechanism stories keep the bar with a search; the centred-search check `Overview` used to make is the new story `SearchWithoutLabel`. `Overview` opens nothing any more (its `play` runs on the visible page, so the settings dialog flashed open on every visit); the settings route is the new story `SettingsFromUserMenu`. `TablePage` and `FormPage` stay.
  - **Storybook: the workspace stories.** `ChatWorkspace`: no search in the bar — „Suchen" sits under „Neuer Chat" in the history column, whose chats are grouped by day; the sources card is titled „Quellen hinzufügen" beside its close button (`rightPanel.header`, `closeLabel`), with the four ways to add a source; the page is a chat with two answers instead of placeholder lines. New: `ChatWorkspaceStart` (a new chat's start page), `ChatWorkspaceEmpty` (a new topic: no history, a dropzone for the sources) and `ChatWorkspaceSettings` (the gear opens „Thema-Einstellungen", a `SettingsDialog` with the rights per role as a `Table`).
  - **Storybook: more overview pages and the login.** New `AppShellLayout` stories `SharedTopics` („Geteiltes Wissen": shared and subscribed topics, „von …", „Thema hinzufügen") and `DiscoverTopics` („Entdecken": the catalog with „Abonnieren" / „Abonniert", two cards per row); the overview fixture takes `section` for the current navigation row. `AuthLayout → Login`: the title as the page's `<h1>`, username and password, „Passwort vergessen?", the language switch (its name contains its visible „DE") and the legal links.
  - **Storybook: `AppShellLayout` is four pages, and shows the current shell.** The old-shell stories are removed — `TablePage`, `FormPage`, `WithCenteredSearch`, `SearchWithoutLabel`, `WithoutPageLabelOrActions`, `NarrowBarKeepsTheLabel`, `WideBarKeepsTheSearchAtItsMaximum`, `BarGivesWayInOrder`, `BarInsetIsTheColumnGutter`: they showed a chrome bar with a central search, which no view has any more. Every other story renders the shell as JustRAG does (the overview without a bar, the topic view without a search), and the same component is split over four pages: `Templates/AppShellLayout` (10 page stories; the 9 mechanism checks — rail positions, resize handle, status corners, side panel in a narrow frame — are out of the sidebar and the docs, `!dev` / `!autodocs`, and still run in `npm test`), **`Templates/Mobile Shell`** (overview and topic view at a 390px phone viewport), **`Templates/Settings`** (`UserSettings`, `TopicSettings`, and the new `AdminSettings`: JustRAG's admin console, thirteen sections in four groups) and **`Native shell`** (the host guide `NativeShell.mdx` is now the docs page of the native stories: `Overview`, `FullScreen`, `OverviewCollapsed` — new, the overview's rail in the desktop app —, `TopicCollapsed`, `Topic`, `WithNotice`, `TopicWithSidePanel`). Mobile and native are pages, not components: `AppShellLayout` picks both arrangements itself, and the app renders one shell. **Story ids changed** (e.g. `templates-appshelllayout--native-shell` → `native-shell--overview`, `--settings-from-user-menu` → `templates-settings--user-settings`). `TopicView` now measures the bar's inset against `--spacing-gutter`. Shared story helpers live in `src/test/fixtures/app-shell-stories.tsx`. **The `search` prop is deprecated** — still rendered for existing call sites, to be removed. **„Workspace" is gone from the stories and docs, as in JustRAG (#116, „topic view")**: `ChatWorkspace` → `TopicView`, `ChatWorkspaceStart` → `TopicNewChat`, `ChatWorkspaceEmpty` → `TopicWithoutSources`, `ChatWorkspaceWithSidePanel` → `TopicWithSidePanel`; the shell fixture's `context="workspace"` is `"topic"`; `SettingsDialog → Workspace` is `Editor`, `ResizeHandle → InAWorkspace` is `BetweenTwoPanes`.
  - **Breaking: `ContentPanel` is removed** (and `ContentPanelProps`). It was the panel that replaced a content area — JustRAG's former knowledge-base settings editor; those settings live in a `SettingsDialog` now, and no consumer uses it. `PanelSection`, which came with it, stays: it moved to `panel-section.tsx` and to Storybook `Components/Forms/PanelSection`, with stories of what it is — the sections of a settings window, including the dialog's search keeping a section's title — instead of the old system-prompt editor.
  - **Breaking: `AppShell` is no longer exported** (nor `AppShellProps`). It was the frame under `AppShellLayout`, public beside it under a name that read like the template; apps use `AppShellLayout`, which is unchanged. `AppShellSidePanel`, `AppShellPanel` and `AppShellPanelResize` stay — they are part of `AppShellLayout`'s API. Its story is `Internals/AppShell` now. **For consumers raising their pin:** JustRAG imports `AppShell` only in `ChatView.sourceRights.test.tsx`, as a wrapper that gives the test a `<main>`; render a `<main>` there instead.
  - **Storybook: the `Layout` group is now `Primitives`.** `Stack`, `Grid`, `Container`, `PageHeader`, `SidePanel` and `ResizeHandle` are the building blocks; the page templates (`AppShellLayout`, `GridLayout`, …) stay under `Templates` — „Layout" next to components named `…Layout` read as the same thing. **Their story URLs and ids changed** (`layout-grid--docs` → `primitives-grid--docs`).
  - **Fix: the native-shell and desktop-host stories render in their own iframe on Docs pages** (`docs.story.inline: false`). They set `data-shell` / `data-titlebar` / `data-host` on `<html>`, which inline turned every other story on the page native (on `AppShellLayout`'s Docs page the brand of `Overview` slid 100px to the right once the native stories had mounted).
  - **Tests: no more timeouts in `npm test`.** It ran the unit project (jsdom, one worker per core) and the story project (Chromium) at the same time; on a many-core machine the unit workers took the CPU and the slowest stories — those driving the real pointer or keyboard — ran into the 15s limit (11 failures in one local run, none when the story project ran alone). `npm test` now runs `--project unit`, then `--project storybook` (the first project is named `unit`; `scripts/test.mjs`); with arguments (`npm test -- <file>`) it is one `vitest run` with them, as before. Also: every story starts with the real pointer off the page (`parkPointer` command, `src/test/storybook-setup.ts`) — a story hovering with `realHover` left it in place, and `SidebarCard → Menu Over Title` started hovered when it ran next at that spot.
  - **Tests: `Editable → Default` waits for the field's focus before Escape.** `Editable` focuses the field one animation frame after the click; on a busy runner Escape came first, went to nothing, and the field stayed open.
- **0.92.0** — **`Item`, `IconTile`, dialog eyebrow and fill footer, `caution` tone.** New `Item` (shadcn/ui `item`, https://ui.shadcn.com/r/styles/new-york-v4/item.json; `ItemTitle` on the DS title scale, 16px semibold, and `m-0` on `ItemDescription`, which must not lean on the consumer's reset). New `IconTile`: a toned icon field, its status tones taken from `badgeFilledTones`. `Dialog`: `DialogEyebrow`, `DialogFooter layout="fill"`, the box `isolate`. New status tone `caution` (orange; tokens `--color-caution`, `-on-caution`, `-caution-container`, `-on-caution-container`; primitives `--p-orange-100/700/900`, `--p-night-amber`) on `Badge` and `IconTile`. Stories `Components/Data Display/Item`, `…/IconTile`, `Components/Overlays/Dialog`.
- **0.91.2** — **Fix: `ChatStage` header wraps on its axis.** The `header` row moved with `--chat-axis-shift` but still laid out across the whole stage, so a long row (a long role name beside the way back) could reach past the column's start edge. New `--chat-axis-width`, set by the consumer beside the shift: the header row is at most that wide and wraps within it. Unset, it spans the stage as before. No item in the row is wider than it, and a `Badge` there wraps its text, a long word included. `Badge` now carries `data-slot="badge"`.
- **0.91.1** — **Fix: an active `SidebarSectionButton` reads as a state.** With `active` (a `SidebarFilterMenu` whose filter hides rows) the button sits on the selected fill, `bg-primary/10` in the primary colour, the fill of a selected row or a pressed ghost button; before, only its glyph turned primary, which at 16px was hardly visible. The fill stays on hover and while the menu is open. Story `Components/Navigation/SidebarSection` › FilterActive. With it, from Storybook only:
  - **Storybook: `Components` is grouped by purpose.** Nine groups — Actions, Forms, Feedback, Overlays, Navigation, Lists & Filters, Data Display, Files, AI — so `Components/Button` is now `Components/Actions/Button`. `BottomTabBar` moved from `Layout` to `Components/Navigation`, `ContentPanel` from `Components` to `Layout`, and „Edit in place" is `Components/Forms/EditInPlace`. **Every component story's URL and id changed** (`components-button--docs` → `components-actions-button--docs`): bookmarks and links to the old ones no longer resolve. `AppShell`, `SidePanel` and `ResizeHandle` say on their pages that apps use them through `AppShellLayout`. `BottomSheet` (0.83.0) and `HoverPreview` (0.84.0), added since, are in `Components/Overlays`.
- **0.91.0** — **`Logo` sizes `xl` and `xxl`.** `xl` is 32px on the type scale (`text-display-lg`); `xxl` is 48px, above the scale on purpose, for the wordmark over an auth card. Both keep the badge proportions of the smaller sizes. Stories `Components/Data Display/Logo`.
- **0.90.0** — **`Sortable`, `SidebarSection`, `Editable`.** `Sortable` (`SortableGroup` · `SortableItem` · `SortableItemHandle` · `SortableGroupHandle` · `SortableDropZone` · `SortableOverlay`) is drag-to-reorder in groups: an item sorts inside its group, the items of another group make room where it would land, and the order changes on a drop (`onValueCommit(value, meta)`). `lockedGroups` are drop targets as a whole and are not sorted by hand, `sortableGroups` are themselves sorted by their handle, `outside` sends an item let go beside the list to a group. Hand-built on the registries' sortable contract (see COMPONENT_GUIDELINES „Hand-built components follow the registry contract"). `SidebarSection` is a named, foldable section of a side panel's list with heading controls and in-place rename; with it `SidebarCardGroup`, `SidebarCardPreview`, `SidebarSectionButton` and `SidebarFilterMenu`. `Editable` is imported from the Dice UI registry. `SidebarCard` takes an `indicator` in its trailing column, which the ⋯ menu stands over. `ActionMenu` sets its dropdown up on first use; until then its trigger is a plain menu button. New dependencies: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@base-ui/utils`, `@radix-ui/react-direction`. Stories `Components/Data Display/Sortable`, `Components/Navigation/SidebarSection`, `Components/Forms/Editable`.
- **0.89.0** — **`Skeleton` / `SkeletonText`.** `Skeleton` is shadcn/ui's placeholder for content that is still loading (size and radius from `className`), on JLU tokens and hidden from assistive technology; `shimmer` lets a light sweep across it where the default pulses, `delay` (ms) shows it only once the load has run that long, so a quick load paints none. `SkeletonText` wraps real text and turns every heading and paragraph into one bar as wide and as high as its text, so the block is as high as the loaded one; text in other elements is not covered and does not belong inside, and it is not nested (`align="center"` for centred text; same `shimmer` / `delay`). Tokens `--animate-skeleton-reveal` / `-pulse` / `-shimmer` and `--skeleton-sheen` (the highlight); still under reduced motion. Stories `Components/Feedback/Skeleton`.
- **0.88.2** — Test only; the package is as in 0.88.0. Neither 0.88.0 nor 0.88.1 reached the registry: the `HairlineLongTitle` story failed the publish run, where the browser's pointer rests on the card and the title is already scrolling when the story starts. The story now brings the line back first.
- **0.88.1** — Test only; the package is as in 0.88.0, which did not reach the registry. The `HairlineLongTitle` story no longer waits for the full scroll time (it failed the publish run).
- **0.88.0** — **`ScrollingText`; a `CardBand` title is one line.** New `ScrollingText`: one line of text, cut with an ellipsis at rest, that scrolls to its end while the pointer rests on it — or anywhere on the `Card` it is in — or while it holds the keyboard focus (after 600ms, `--scrolling-text-delay`; steady pace; back at once on leave; a jump instead with reduced motion; a text that fits does nothing). `asChild` for a button or a link. A `CardTitle` in a `CardBand` is such a line now, instead of running onto a second one, so the band and the rule under it are at the same height on every card of a grid; an element inside the title is wrapped in `ScrollingText asChild`. **Changed:** a band title that showed two lines shows one. Story `Components/Data Display/Card` › HairlineLongTitle.
- **0.87.0** — **`AppShell` / `AppShellLayout`: `statusPosition="top-end"`.** The `status` card in the main area's top-right corner, up to 24rem wide (full width below `sm`), for a message that asks for an action, such as a new version waiting for a reload. It is main's first child, sticky and of no height: it stays in the corner while the page scrolls, covers the page without moving it and never reaches over a side column; the holder, its height cap and its scrolling are the bottom corner's. Story `Templates/AppShellLayout` › WithSystemStatusTopEnd.
- **0.86.0** — **`ChatStage`: one centre axis.** New `header` slot: a centred row above the content, in the empty and the docked state. New `--chat-axis-shift`, set by the consumer on the stage: the length the column's centre axis moves towards the start edge when the column keeps clear of the shell's floating card. The `header` row and `MessageScrollerButton` follow it, so they stay on the composer's axis; unset, nothing moves. **Consumers** that move their column set the variable instead of overriding the button's `left`. Story `ChatStage / Shifted axis`.
- **0.85.0** — **`PromptSuggestions` holds its place.** `reserveSpace` keeps the component's space while there are no suggestions (invisible, nothing to reach) and keeps its header row in every state, so the component is as high with nothing, with placeholders and with suggestions, and a composer centred above it does not move when they arrive or stay away. `loading` shows three placeholder chips in the row until the suggestions are there (`loadingLabel` announces it); they follow `revealDelay`, so a load that is over within that pause never shows them. Without either prop an empty list still renders nothing.
- **0.84.1** — **Fix: `HoverPreview` and the keyboard.** A preview opened by keyboard focus stays when the pointer moves onto the card and off again (it closed although its item still had focus). Enter and Space on the trigger close the preview, as a pointer press does.
- **0.84.0** — **Calm previews.** A large preview no longer opens because the pointer passed over something.
  - **Feature: `HoverPreview` / `HoverPreviewGroup`** (see the inventory): opens on rest, stays warm for the neighbours, one card per group that moves between its items. Story `Components/HoverPreview`.
  - **Behaviour change: `AttachmentChip`** (and `PromptInputAttachment`) shows its preview through `HoverPreview` — after the pointer has rested on the chip, where it used to open at once (`openDelay` 0). `PromptInputAttachments` wraps its chips in a `HoverPreviewGroup`; a consumer that renders `AttachmentChip`s itself (a sent message) wraps the row in one to get the shared card.
  - **Breaking: `AttachmentChip` takes no `title`** (removed from the props, dropped at runtime): its tooltip showed together with the preview. A name the chip cuts off is written out under the preview instead. **Consumers** remove the `title` they pass.
  - `HoverCard` and the `PromptInputHoverCard*` wrappers are unchanged.
- **0.83.1** — No change for consumers: 0.83.0 again, with a stories file that typechecks (0.83.0 was merged over a commit that had dropped its `userEvent` import, so its CI and registry publish failed; the git tag `v0.83.0` builds and works). Adds tests for the side panel's maximise button, launcher keys and tooltips, the card's close button and its closing rule, and `BottomSheet`'s height rule.
- **0.83.0** — **Behaviour change** for every `AppShell` consumer (JustRAG's citation side panel): the narrow arrangement starts at 768px and has no tab bar, and the right card closes itself where it stops fitting.
  - **Feature: `AppShellSidePanel`.** A tabbed panel at the frame's end edge, rendered anywhere under an `AppShell` and portalled into the frame: tab strip, `+` menu and empty-state launcher list (`launchers`, `onLaunch`, one-key `shortcut` per launcher), drag-resize (`resize`), maximise (`maximizeLabel`/`restoreLabel`, optionally controlled), a toggle that hides the panel and keeps its tabs. `toggleKeyShortcuts` / `maximizeKeyShortcuts` name the app's chords for `aria-keyshortcuts` and the tooltips; the chords themselves are the app's to handle. Types `AppShellSidePanelProps`, `AppShellSidePanelTab`, `AppShellSidePanelLauncher`.
  - **The frame's shrinking rules** (after T3 Code's; relative since **0.94.0**): a side panel is at most 70% of the row and leaves the main area as wide as the expanded left column; an expanded left column that would leave the main area narrower than the side panel shows as its rail (the consumer's `isOpen` is not changed); the page keeps clear of the open card (`--app-shell-bubble-inset`) only while the page beside it is at least twice the card and as wide as a side panel, and never while the left column is folded for the panel; where that stops, an open card closes (`onOpenChange(false)`), and a card the frame closed opens again with the room.
  - **Breaking: the narrow arrangement starts below `md` (768px), not `lg` (1024px)** — `DESKTOP_QUERY` is `(min-width: 48rem)`. A 900px window is a narrow desktop, handled by the rules above. **Consumers** that ask the same question themselves (a `max-width: 1023px` media query, a `useIsMobile`) move to 767px.
  - **Breaking: no `BottomTabBar` in the frame.** Below `md` the page stays on screen: the left column is a drawer from the left edge, opened by a toggle at the start of the bar (`TextAlignStart`); the right card is a `BottomSheet`; a shown side panel fills the frame. `mobileTabs` / `activeMobileTab` / `onMobileTabChange` still name what is open; `mobileTabBarLabel` is optional, deprecated and unused. `BottomTabBar` stays exported. **Consumers:** offsets that cleared a 60px tab bar (JustRAG's `Toast.css`) are no longer needed.
  - **Feature: `AppShellPanel.narrowAction`** / `AppShellLayout` `sidebarNarrowAction`: the navigation's primary action in the drawer's bottom row, beside the footer in its short form.
  - **Feature: `AppShellPanel.closeLabel`** (right card): given, the card has a close button in its top end corner.
  - **Feature: `BottomSheet`** (see the inventory): content height up to half the screen, then half/full stops.
  - **`Drawer` is on Base UI** (`@base-ui/react` 1.9.0 in, `vaul` out; externalised in the build). Exports and `direction` stay; new `DrawerBody`, and `snapPoints` / `snapPoint` / `onSnapPointChange` pass through. **Breaking:** the selector `data-vaul-drawer-direction` is `data-direction`, and `DrawerContent` takes Base UI's popup props — Radix's `onOpenAutoFocus` / `onCloseAutoFocus` are `initialFocus` / `finalFocus` (JustRAG's citation sheet used the latter). `DrawerTrigger` / `DrawerClose` keep `asChild`.
  - Icon buttons of the side panel and the card's close button have tooltips, with the shortcut where one is named.
- **0.82.0** — Breaking for importers of `noticeVariants` only; no app imports it.
  - **Breaking: `noticeVariants` is removed** (deprecated since 0.62.0). It was `alertVariants` under another name: import `alertVariants`. `Notice` stays, deprecated, until its consumers have moved to `Alert`.
- **0.81.0** — **Behaviour change** (JustRAG KI-1021): the right column of `AppShell` / `AppShellLayout` floats on the web too.
  - **The right column is a card from `lg` up**, on the web and in a native window alike (0.80.0 did this under `<html data-titlebar>` only): a card over the main area below the bar (`app-shell-bubble`), its toggle the last control of the bar. It takes no width, so it has no rail and no resize handle — on the right column `resize` and `collapsedPreview` no longer apply; `width` sizes the card. The frame's columns are for what frames the app (navigation, a host's own sidebars); what belongs to the page floats. Below `lg` nothing changes. **Consumers:** content that must stay readable beside the open card keeps clear of it (next item); tests that look for a right `separator` or a right rail need the card instead.
  - **`--app-shell-bubble-inset`** on `app-shell-content` while the card is open: the card's width plus its 0.5rem offset and the same gap. Unset while it is closed or locked.
  - **The card's toggle**: `AppShellPanel.toggleIcon` (default: a neutral list icon — not the sidebar icons, which stand for a frame column; the open state is the ghost button's open tint, not a second icon) and `toggleTooltip` (hover and keyboard focus).
  - **`AppShellPanel.locked`** (`{ description }`): the card exists but this user may not open it. The toggle stays in the bar — dimmed, `aria-disabled` but focusable, a small lock on hover and focus, `description` as its accessible description — and no card is rendered.
  - **`AppShell` prop `topBarClearsToggle`**: the toggle lies over the bar's end instead of taking width from `topBar`, which leaves `--app-shell-bar-end-reserve` free there. `AppShellLayout` sets it and keeps the room inside its end region, so the centred `search` stays on the bar's centre (in 0.80.0 the toggle moved it by half its width under a hidden title bar).
- **0.80.0** — Additive (KI-998, Electron hosts). No change without the two new `<html>` attributes.

  - **Feature: native shell.** `<html data-shell="native">` (set by an Electron preload) lets the window's OS material — macOS vibrancy, Windows 11 Mica — show through `AppShell`'s side columns: `html`, `body`, the frame's root and the side columns paint nothing, the main column the opaque canvas. New token `--color-window` (what the root paints: the canvas, `transparent` under the flag). The side columns add no tint of their own, in either scheme; how much shows through, and whether any does, is the OS's ("Reduce transparency"). The narrow-screen arrangement stays opaque. The left column gets the default cursor and non-selectable labels.
  - **Feature: hidden title bar.** `<html data-titlebar="inset">` (macOS `hiddenInset`; `hidden` in full screen) makes the frame's first row the window's title bar: the left column's header row starts after the window controls (`--titlebar-inset-start`, 100px) so the brand stands beside them; the row — column headers and chrome bar, marked `data-app-region="drag"` — drags the window, interactive children excluded (`data-app-region="no-drag"` opts a custom control out). A collapsed column leaves the title bar: the bar spans the window's full width over the rail's top row and carries the column's `header` and toggle (`SidePanel` `railToggleContainer`), and the rail below takes the canvas colour; without a left column the bar starts after the controls; without a `topBar` an empty row takes its place (`app-shell-titlebar`). A `notice` becomes the frame's last row (full width at the bottom; above the tab bar on a narrow screen) instead of its first. New `AppShell` / `AppShellLayout` prop `titlebarControls`: the app's window controls (history back/forward), rendered at the start of the bar and only under the attribute. The right column floats under the attribute: a card over the main area below the bar (`app-shell-bubble`), its toggle the last control of the title row, no rail and no resize handle. `AppShell` reads the attribute live (`lib/use-titlebar.ts`). `SidePanel` takes `titlebarInset` for standalone use and now carries `data-slot="side-panel"` / `data-side`.
  - **Tooltips keep out of the title bar.** Under `data-titlebar` `TooltipContent` treats the window's top 56px as outside the viewport (`collisionPadding`), so every tooltip — `TitleTooltips` included — flips or shifts out of the title row whatever side the call site asks for. A collapsed rail sets `data-tooltip-side`, which `TitleTooltips` reads: a `title` hint on a rail icon opens into the page, like `NavItem`'s tooltip. Story `Components/Tooltip` › KeepsOutOfTheTitleBar.
  - **`AppShellLayout` `pageLabel` takes a breadcrumb.** A string label is still wrapped in a `<p>`; any other node is wrapped in a `<div>` (same classes, `app-shell-page-label`), because a `<p>` may not hold a `Breadcrumb`'s `nav`. A consumer that passes an element and selects the `<p>` has to follow.
  - Under the attribute the app's `titlebarControls` stand in the open left column's header row (brand, controls, toggle), and that column is at least 296px wide while it holds them; buttons in the slot are compact (28px); `--titlebar-inset-start` is 100px.
  - **`SidebarCard`: the ⋯ menu reserves no room.** A row whose only trailing control is the ⋯ trigger lets the title run to the row's edge; on hover, focus or while its menu is open the trigger shows over the title's end and the title fades out under it (a mask); the trigger has a fill only while the pointer is on it or its menu is open (`data-menu="over-title"`). Beside a checkbox or an `extra`, and without hover (touch), it keeps its place in the trailing column. Story `Components/SidebarCard` › MenuOverTitle.
  - **`DialogContent` `showClose`** (default `true`). `false` leaves the built-in close button out, for a command palette — a dialog that is one field and its results.
  - **`SidebarAction` `trailing`.** A node at the row's end, right-aligned (a shortcut hint, a count); the label truncates before it.
  - **`data-desktop-only`.** An element with this attribute is hidden unless the host marks the page as the desktop app (`<html data-host="desktop">`, any platform): for what only the desktop app offers, such as the hint of a shortcut a browser keeps for itself.
  - **`SidebarCardList` is one Tab stop** (WAI-ARIA roving tabindex, `lib/use-roving-rows.ts`). `↑`/`↓` move between the rows, `←`/`→` between a row's own controls (title, checkbox, ⋯), `Home`/`End` to the ends, `Tab` leaves the list; the stop is the row that last had focus, else the active row, else the first. Several lists that read as one (a history grouped by day) sit inside an element marked **`data-sidebar-card-groups`**: the whole is then the one Tab stop and the arrow keys run across all of them. Behaviour change for keyboard users: a row's ⋯ and checkbox are reached with `→`, no longer with Tab.
  - **`AppShellLayout` `bar`** (default `true`). `false`: the view has no chrome bar in either arrangement, and the page starts at the top of the main column — for a view whose navigation and search live in the left column.
  - **`MessageScroller` upper-edge fade.** The viewport fades the transcript out over its upper 3rem while content lies above (`data-scrollable` contains `start`), mirroring the lower-edge fade, so a scrolled transcript no longer ends in a hard cut under the chrome bar. The jump button (`MessageScrollerButton`) is a circle.
  - **Visual: one standard for hover fills.** New tokens `--color-hover` (`bg-hover`: a control on a plain surface — one tone step, `surface-container-low`) and `--color-hover-raised` (`bg-hover-raised`: a control on a surface that already has the hover tone, such as a hovered row or the tab strip — `surface-container`). Every control's hover fill uses one of them. Controls that hovered two or three steps darker are now on the standard and read quieter: `Button` `outline`, `FilterChips`, the `PromptInput` attachment chip / select trigger / tab item, the `PromptSuggestions` paging arrows, the zoom label of `ImageViewer` and `PdfViewer`, `ColorField`'s custom row, and `SidebarCard`'s ⋯ trigger. Unchanged on purpose: `Table` row hover (its band logic), the `InlineCitation` text highlight, and selection / keyboard-highlight states.
  - **Feature: `ThemeProvider` `onThemeApplied(theme, resolvedTheme)`.** Fires on mount, on every new choice and on an OS switch while on "system", so a host can mirror the scheme to its window (`nativeTheme.themeSource`).
  - Host setup (BrowserWindow options, preload, IPC, menu shortcuts, the app icon): Storybook „Native shell". Stories `Templates/AppShellLayout` › NativeShell, NativeShellCollapsed, NativeShellWorkspace, NativeShellWithNotice.

- **0.79.0** — Additive (JustRAG system notice placement).

  - **Feature: `AppShell` / `AppShellLayout` `statusPosition`** (`"top"` default | `"bottom-end"`). `bottom-end` puts the `status` slot in the main area's bottom-right corner, up to 24rem wide (full width below `sm`), in a zero-height row under `<main>`, so it never scrolls with the page, never covers a side column and sits above the tab bar on a narrow screen. The card's holder is capped at the main area's measured height (less the insets) and scrolls beyond that, taking the pointer, so its title and close button stay reachable on a short screen or at high zoom; the holder carries the card's radius and overlay shadow. Stories `Templates/AppShellLayout` › WithSystemStatusBottomEnd, WithSystemStatusBottomEndTall.
  - **Feature: `Alert` `layout="toast"`.** The pill's floating surface (container fill, tinted border, overlay shadow) with the box's flow — title over text, actions on their own row — for that corner.
  - **Fix: no title dot after a banner's icon.** A banner without a title showed „ⓘ · Text": the dot rule matched the inline icon as the preceding sibling. The icon is now `data-slot="alert-icon"` and excluded. Story `Components/Alert` › InlineSeparator.
  - **Fix: the banner's icon is centred on the text.** It sat 1.5px high (`align-text-bottom` on a 20px box); it is now one line tall (`1lh`) and aligned to the line's top, so it centres on the first line whatever the font. Same story.

- **0.78.0** — Visual (JustRAG chat transcript).

  - **`MessageScroller` lower-edge fade.** The viewport fades the transcript out over its lower 3rem (a `mask-image` gradient) while there is more to scroll to — the primitive's `data-scrollable` contains `end` — so the content no longer ends in a hard cut above the composer; at the live edge there is no fade and the last line stays fully visible. This is the registry's `scroll-fade-b`, which the 0.46.0 import listed as carried over but never applied.

- **0.77.0** — Additive (JustRAG role tiles in „Verhalten").

  - **Feature: `SelectableCard` `selectedLook`** (`"fill"` default | `"outline"`). `outline` shows the selected card with a 2px dotted primary border on the plain surface — no tint, no ring — for a pick that previews rather than chooses (the role shown in the preview while another one is in use). The card carries `data-look`. Story `Components/SelectableCard` › PreviewPick.
  - **Feature: `SelectableCard` `footerAction`.** A control centred at the card's foot (e.g. a primary „Verwenden" shown on hover), a sibling of the pick target like `action`: clicking it does not pick the card. Wrapper slot `selectable-card-footer-action`.

- **0.76.0** — Visual (JustRAG „Mein Wissen" cards).

  - **Hairline card glow.** `CardBand` is no longer a tinted bar (grey without a colour, muddy with a dark one): it is the card's own surface, lit by a radial glow from the lower left that fades into transparency, over a faint wash from the left edge. The glow colour is `--card-glow`, set by `cardAccentStyle`: the accent colour lifted to at least mid lightness, so a dark navy still glows. `CardHairline` stays a solid 2px rule with a soft halo rising into the band (none with reduced colours). Without an `accentColor`: a faint primary glow and a 1px rule in the border colour. New tokens `--card-glow-strength`, `--card-glow-wash`, `--card-rule-glow-blur`, `--card-rule-glow-strength` (stronger in dark mode). Raised contrast still shows a solid tint. Story `Components/Card` › HairlineGlow.
  - **`Badge` filled `primary` is the accent's light tint** (`bg-primary/10 text-primary`, like a nav row's active state) instead of the solid accent — a status, not a button. Every `tone="primary"` badge changes.

- **0.75.0** — Additive (JustRAG AI-use notice).

  - **Feature: `AlertDialog`.** shadcn/ui's `alert-dialog` imported faithfully, then normalised to JLU tokens (`bg-scrim/50` + `backdrop-blur-sm` like `Dialog`, `surface-container-lowest`, `outline-variant`, `shadow-modal`, box radius). Adopted as the modal type for messages that need an answer: the description is body text in the full text colour (not muted), `text-sm/6`, paragraphs 12px apart, title 16px above, footer 24px below, actions `text-sm font-medium`; the box scrolls when taller than the viewport, so the actions stay reachable at 400% zoom.
  - **Feature: `NoticeDialog` + `NoticeDialogLink`.** A notice that has to be accepted or declined, built on `AlertDialog`: focus on the title, the whole text as description, optional confirm checkbox, links that open in a new tab and say so to screen readers. Stories `Components/NoticeDialog` › WithConfirmation, LinkList.

- **0.74.0** — Additive (JustRAG system messages, KI-936).

  - **Feature: `AppShell` / `AppShellLayout` `notice`.** The frame's place for an outage or maintenance: its first row, top of the viewport, full width over both columns and above the bar, in both arrangements; in the flow (it pushes the frame down) and never scrolled away. Wrapped in a named `region` (`noticeLabel`, default „Systemmeldung"). The columns sit in a row (`data-slot="app-shell-row"`) that exists with or without a notice, so one appearing never remounts them.
  - **Feature: `AppShell` / `AppShellLayout` `status`.** A floating message about reduced operation at the top centre of the main area (`data-slot="app-shell-status"`): sticky at the top of `<main>`, zero height, so the page neither moves nor reflows; at most 48rem wide. No landmark — the message brings its own live role.
  - **Feature: `Alert` `layout`** (`AlertLayout`: `box` default | `banner` | `pill`). `banner`: the tone's solid colour (`bg-error text-on-error`, …; neutral on `inverse-surface`), no radius, a slim centred row, the icon inline with the text. `pill`: the tone's container fill, a tinted border, `shadow-overlay`, as wide as its text. In both, title, text and `AlertAction` flow on one line — „**Titel** · Text Aktion" (the `·` only when a title precedes the text) — and wrap. `box` is unchanged. Stories `Templates/AppShellLayout` › WithSystemNotice, WithSystemStatus.

- **0.73.0** — Additive (JustRAG category colours, role headers, „Farben" setting).

  - **Feature: legible custom colours.** `legibleColor(color)` keeps a free colour readable on the canvas: a colour too close to it (near white in light mode, near black in dark mode; thresholds `--legible-flip-above` / `--legible-flip-below`) has its lightness mirrored, hue and chroma kept. `onColor(color)` is a black or white glyph on a fill: white while it reaches 3:1 (relative luminance below 0.3), black otherwise. Every custom-colourable component goes through it: `cardAccentStyle` (`--card-accent`, plus `--card-on-accent` for content on a filled accent), `categoryTone` and `FilterChips` option colours.
  - **Feature: `ColorField` preset grid.** The pill opens a grid of the system colours (`presets`, default `COLOR_PRESETS`: JLU blue + `CATEGORY_PALETTE`); „Eigene Farbe…" under it opens the browser's own picker for a colour outside the palette. The hex is no longer typed in place. New props `presets`, `labels` (`ColorFieldLabels`: `custom`, `presets`).
  - **Feature: „Farben" appearance setting.** `AppearanceProvider` holds a third preference, **colours** (`system` | `reduced`, `useColors`, `ColorsChoice`), remembered per browser and mirrored to `<html data-colors>`. `AppearanceSettings` gains the row (labels `colors`, `colorsSystem`, `colorsReduced`, optional `colorsDescription`). With `reduced` a `CardBand` has no tint; an app hides its own decorative colour (glows) on `[data-colors="reduced"]`.
  - **`CardBand` at raised contrast and without a colour.** At contrast `medium` / `more` the band is a solid tint instead of the gradient; a card without `accentColor` gets a neutral grey band.

- **0.72.0** — Breaking (JustRAG hairline cards, KI-967).

  - **Breaking: `Card variant="discover"`, `CardCover` and `CardVariant` are removed.** Superseded by the hairline card: rebuild a discover card from `CardBand` (title + controls), `CardHairline` (the category on the rule), `CardContent` and `CardFooter`.
  - **Feature: hairline card.** `Card` takes `accentColor` (any CSS colour, carried as `--card-accent`), `tint` (the colour faded in from the left edge) and colours `accent`'s edge with it (primary without one). New `CardBand` (title and the card's own controls on a faint tint of the colour, flush top; a `CardTitle` in it takes 18px, two lines) and `CardHairline` (2px rule in the colour, `cardNeutralAccent` without one, carrying one item — a badge, an icon tile — centred on it; empty, it keeps a badge's room so a grid lines up). In a card with a band, `CardContent` grows and `CardFooter` sits at the bottom; other cards keep their layout. Helpers `cardAccentStyle`, `cardNeutralAccent`. Stories `Components/Card` › Hairline, HairlineCatalog, Row.
  - **Feature: `SelectableCard` / `SelectableCardGroup`.** A card the user picks: in a group a radio (Radix RadioGroup — one tab stop, arrow keys), alone a toggle (`aria-pressed`). Selected: primary border, 1px ring, primary tint; `action` slot for the card's own menu beside the pick target; takes `accentColor`. `selectableCardClassName` for card-shaped buttons beside them. New dependency `@radix-ui/react-radio-group`. Story `Components/SelectableCard`.
  - **Feature: edit in place.** `Input` / `Textarea` `variant="editable"` and `SelectTrigger` `variant="editable"`: the field keeps the look of the text it stands in for (font, size, line height, alignment, colour inherited — set them on the element around it), marked by a dashed `currentColor` outline that turns solid on focus; the textarea grows with its content; a read-only field drops the outline at rest. Story `Components/Edit in place`.
  - **Category palette in dark mode.** `--color-category-N` dims toward the card surface in dark mode (`--category-strength`, 70 %). `categoryTone(color)` gives a free colour (an admin-picked hex) the same treatment; `CATEGORY_PALETTE` exports the light hues (a test ties them to the tokens). `--category-glow-strength` (30 % light, 16 % dark) sizes a large glow in a category's colour.

- **0.71.1** — Fix (JustRAG settings windows).

  - **Fix: `SettingsDialog` search keeps a section listed by any text hit.** A section without `SettingsRow`s (a version history, a list) dropped out of the open search 400ms after a query that only matched its text; now any visible occurrence counts as a hit (filtering still goes by rows only).

- **0.71.0** — Additive (JustRAG settings windows).

  - **Feature: `SettingsDialog` row search.** The search also matches the open section's `SettingsRow`s (label and description): hits are drawn with the CSS Custom Highlight API (`::highlight(settings-search)`, warning-container colours), and unless the query names the section itself, everything in it that is not a matching row is hidden (rules in `tokens.css`). A section with no matching row stays whole; the open section stays listed while its rows match, and counts as a miss only after 400ms without a matching row (time for rows that content opens or loads for the search). `SettingsRow` marks its parts with `data-slot="settings-row-label"` / `"settings-row-description"`. New `useSettingsSearch()` (`{ query, filtering }`) lets content open parts that are not rendered (closed Collapsibles) while filtering; `data-search-keep` keeps an element (a group heading) visible as long as its container is — `PanelSection`'s title row carries it.
  - **`SettingsDialog` maximized inset.** Maximized, the section pane's side inset grows with the window — 64px from `lg`, 192px (`px-48`) from `xl`, 32px below — title, content and footer share it.

- **0.70.0** — Additive (JustRAG settings modals).

  - **Feature: `SettingsDialog` `maximizable`.** A toggle left of the close button („Maximieren" / „Wiederherstellen") fills the window — 1rem inside it from `sm`, full screen below — whatever `size` and `fitTo` say; uncontrolled, or controlled via `maximized` + `onMaximizedChange`. Story `Components/SettingsDialog` › Workspace.
  - **Fix: `fitTo` on a dialog mounted open with its target.** When the `fitTo` element is an ancestor mounted in the same commit (a deep link, or a navigation that renders the page and the open dialog together), React attaches its ref only after the dialog's layout effect, so `useElementBox` measured nothing and the dialog fell back to the unfitted `xl` window. The hook now looks once more before paint.

- **0.69.0** — Additive (JustRAG topic settings and home cards).

  - **Feature: `Accordion`.** shadcn/ui's accordion via the shadcn CLI, on JLU tokens. Story `Components/Accordion`.
  - **Feature: `Carousel`.** shadcn/ui's carousel on Embla, with `CarouselDots` and edge fades; opt-in wheel scrolling. New dependencies `@radix-ui/react-accordion`, `embla-carousel-react`, `embla-carousel-wheel-gestures`. Story `Components/Carousel`.
  - **Feature: `ColorField`** (+ `normalizeHex`). Story `Components/ColorField`.
  - **Feature: `Card variant="discover"`** with `CardCover` and `CardMeta`.
  - **Feature: `SegmentedControl variant="tile"`, `FileDropzone variant="translucent"`.**
  - **Feature: `ActionMenuItem.opensPage`** (a trailing ↗) and `ActionMenu variant`.

- **0.68.0** — Additive (JustRAG admin dialog, KI-944).

  - **Feature: `SettingsSection.group`.** A window with many sections can say which belong together: a heading over each run of consecutive sections with the same `group`, as a `role="group"` named by it (13px, outline grey, the sidebar list title's style). Sections without `group` render exactly as before; a search drops the heading of a group with no match. **With any group the column shows no title** — the grey list label is dropped, so it never stacks on the first group's heading; `title` stays the dialog's accessible name. Without groups the grey label stays. Keep a group's sections adjacent — a split group gets its heading twice. Story `Components/SettingsDialog → Groups`.
  - **Fix: the section scrolls under its title.** The section heading is fixed and only the content scrolls (`data-slot="settings-dialog-content"`), so the scrollbar starts below the title row instead of running up to the dialog's top edge next to the close button, and a section opens scrolled to its top, not where the last one was left; content scrolling under the title fades out there (`useScrollFade`; at the bottom too while more follows). Every `SettingsDialog` (user, KB and admin settings).

- **0.67.0** — Additive (JustRAG preview).

  - **Feature: `Spinner variant="dots"`.** Three dots pulsing in turn (keyframes `spinner-dot`, token `--animate-spinner-dot`), still dimmed and still under reduced motion; same `role="status"` and label as the ring. For a reply being prepared in a chat. Story `Components/Spinner → Dots`.
  - **Visual: `InlineCitationCardTrigger` shows the pointer cursor** on hover, like every other clickable control.

- **0.66.0** — Preview back link in the subheader (JustRAG preview).

  - **Breaking (0.65.0 API only): `PreviewHeader` / `PreviewDialog` drop `back`.** The back link is `PreviewBackLink` now and leads the subheader: pass it as `toolbarStart` of the viewer, or first in a `toolbar` row. The title row keeps its height whether or not a preview was opened from a list. Story `Components/PreviewDialog → WithBackLink`.
  - **Feature: `toolbarStart`** on `PdfViewer`, `ImageViewer` and `RichTextEditor` (pinned, before their own controls).

- **0.65.0** — Additive (JustRAG source previews, KI-929).

  - **Feature: `PreviewDialog`, `PreviewHeader`, `PreviewHeaderBand`.** The frame every document preview shares, moved out of JustRAG: one dialog, one header band, the viewer below, actions in an optional footer. Stories `Components/PreviewDialog → Text`, `Image`, `WithTitleFieldAndFooter`, `WithBackLink`.
  - **Feature: `ImageViewer`.** Zoom, download slot, copy as PNG and fullscreen in the PDF/text viewers' toolbar; drag to pan when zoomed in.
  - **Feature: `AttachmentChip`.** The composer's attachment chip as its own component, read-only without `onRemove`; `PromptInputAttachment` now renders it (unchanged look). Story `Components/AttachmentChip`.
  - **`FilePreview`:** `text`, `badge` and `children` (a text page, a badge override, a custom body).
  - **`RichTextEditor`:** `count` (`toolbar` default, or `none`) and `onCountChange`. **Visual:** the toolbar's end group no longer scrolls with the formatting controls, so the last button ends under the dialog's close button even when the row overflows (it sat at the dialog edge in edit mode).

- **0.64.0** — Additive (JustRAG preview).

  - **Feature: `TitleTooltips`.** One component at the app root turns every native `title` into the DS tooltip, including titles added later or inside portals, so a consumer needs no per-call-site migration. Opt out per subtree with `data-native-title`. Stories `Components/TitleTooltips → NativeTitles`, `InsideMessage`, `InsideMessageDark`.
  - **`TooltipTrigger` sets `data-slot="tooltip-trigger"`**, so the catch-all skips elements that already have an explicit tooltip.
  - **`Message` sets `data-tooltip-tone="inverse"`**: a native title inside a message gets the same inverse tooltip as `MessageAction`, which stays visible over a primary user bubble. `Tooltip` itself is unchanged.

- **0.63.0** — Text-field focus follows the contrast setting (JustRAG preview).

  - **Visual: no focus cue on text fields at contrast `normal`.** A text field matches `:focus-visible` on every click, so the `primary` border plus the 2px `focus-ring` showed on every click into `Input`, `Textarea`, the `Select` field, `TokenInput`, `InputGroup` (hence `PromptInput`) and the open `Combobox` panel. At `normal` they now keep their resting border and show only the caret; at `medium` and `more` a 3px halo in the sidebar's active-row tint (`primary/10`, `error/10` when invalid) appears; `more` keeps its forced outline on top. Width from the new custom property `--field-focus-halo` (`tokens.css`: 0px / 3px). The border no longer turns `primary` on focus at any setting.
  - **`AppearanceSettings`: no default contrast description.** `labels.contrastDescription` still sets one.

- **0.62.0** — Additive; nothing removed or renamed. `Notice` is deprecated, not removed.

  - **Feature: `Alert`** (`AlertTitle`, `AlertDescription`, `AlertAction`, `alertVariants`, `AlertProps`, `AlertTitleProps`, `AlertTone`; from KI4JLU/Design-System#57, without the other components of that PR). Inline box message with five tones (neutral, info, success, warning, error), a status icon per tone, opt-in live region (`live`), optional close button and an action row. Box radius (`--ui-radius-box`), like the other multi-line surfaces; the icon slot is `aria-hidden`.
  - **Deprecated: `Notice`, `noticeVariants`.** One component for every inline box message: `Notice` now renders an `Alert` (same tone, no icon unless given, no role), and `noticeVariants` is `alertVariants`. Visible change: the neutral Notice takes Alert's `surface-container-high` instead of `surface-container`, and a given icon is 20px instead of 16px. Stories `Components/Notice` removed; see `Components/Alert`.
  - **Visual: info is blue.** `--color-info` / `-container` / `on-info-container` move from teal to blue (light: `blue-700`, fill `blue-100` #d1e4ff, text `blue-800` #003366; dark: `blue-300` #7cb3ff on a 28 % `blue-600` tint). Teal read as a second green next to success. Repaints every info surface (Alert, Badge, Toast).
  - **Visual: `Toast` takes the `Alert` look.** The white panel with a 4px status edge is replaced by the tone's filled container pair, box radius and a transparent 1px border, plus `shadow-overlay`; title, description, icon and ✕ take the tone's text colour. Both read the one map `alertToneSurfaces` (`alert-variants.ts`), so a toast and an inline message in the same tone cannot drift apart. `toastIconVariants` keeps its `variant` for compatibility but no longer colours the icon.
  - **For consumers raising their pin.** Replace `<Notice tone icon>` with `<Alert tone icon>` (`AlertDescription` around the text); JLURAG has 3 call sites.

- **0.61.2** — Sidebar rows (JustRAG source list).

  - **`SidebarCard` `error`** — a failed row is tinted in the error colour and carries the message as its tooltip and accessible description, without an extra line; a selection tint wins.
  - **One trailing column.** The ⋯ trigger, an `extra` button and the checkbox (now in a 32px box) are 32px wide on the row's 4px end inset; a visible `extra` (retry) renders last, in the column the checkbox takes in selection mode.
  - **`SidebarCard` `busy`** — work in progress on a row: the leading tile becomes a spinner, the text (e.g. „3/4 Embeddings werden erzeugt") its tooltip and accessible description, no status line; `error` wins.
  - **Status tooltip** — `error` / `busy` show in the DS `Tooltip` on the row (no native `title`); the row title no longer carries a native `title` either.
  - **Current and hovered rows** — an `active` row's title and tile take the primary colour (medium weight), like an active `NavItem`; an openable row's tile turns primary on hover. The ⋯ trigger has no fill of its own on hover.
  - **`SidebarSelectionBar` lines up with the rows** — the cards' start inset, gap and icon slot (`iconSlot`, as on `SidebarCardList`): ✕ over the tiles, the count over the titles, 32px batch buttons over the checkboxes.

- **0.61.1** — `RichTextEditor` and `PdfViewer` toolbars sit on `surface` (the chrome colour, `--p-gray-25` in light) instead of the page white, so a preview window's header rows read as one band above the document.

- **0.61.0** — Additive props; visual changes to the dark palette, the canvas tokens, `CodeBlock` and the citation chip (KI-931 follow-ups from the JustRAG preview).

  - **Dark palette.** New primitives `--p-night-*`: neutrals #0e0e0e / #191919 / #1e1e1e / #272727 / #353535 / #3c3c3c and accent pairs (pink, orange, yellow, green, cyan — bright and deep — plus purple). Dark surfaces use them: background, surface, canvas and side panels #0e0e0e, `surface-container-lowest` (cards, menus, dialogs, fields) #191919, low #272727, container / high #353535–#3c3c3c, dividers #353535. Dark status colours: error #ff5b8a, success #a4dc7b, warning #ffd76f, info #6adde7 — each container a 28 % tint of its deep shade (#e84077, #009e6a, #ffd76f for warning, #008da6) on #0e0e0e, with the bright shade as text. Dark accents: teal → cyan, violet → purple, green, rose → pink, amber → orange; `on-primary` #1e1e1e, hover / active mix in white. Standard stays the JLU blue.
  - **Canvas and side panels.** `--color-sidebar` is white like `--color-canvas` (one colour for the app frame); contrast `medium` / `more` move only the canvas: light `--p-gray-25`, dark black.
  - **`Dialog`: close-button geometry as custom properties** — `--dialog-close-inset` (18px), `--dialog-close-size` (36px), `--dialog-close-reserve` (both). The ✕ is placed with them; `PdfViewer`'s and `RichTextEditor`'s toolbars end at `--dialog-close-inset` (8px outside a dialog), so a dialog's last toolbar control lines up with its ✕ and follows any change to it.
  - **`RichTextEditor` and `PdfViewer`: `plain`** — no grey canvas around the page: the document fills the frame on the page colour, PDF pages divided by a hairline (a preview window). Default unchanged.
  - **`CodeBlock`: header row** — `language` on the left, the actions on the right (an app's `actions`, an icon-only copy button, and with `collapsible` a fold toggle; `defaultCollapsed`, `collapseLabel`, `expandLabel`), a hairline, then the code. `--color-code-surface` is neutral #191919 (was blue-grey). Copy keeps its `copyLabel` / `copiedLabel` as the button's name.
  - **`PromptInput`: drop zone, in two steps like `FileDropzone`** — *armed* while files are dragged over the area that lights it up (dashed primary border, `dropLabel` — default „Dateien hier ablegen" — over the composer); *over* while they are directly above the composer (the primary tint and the focus ring). `data-dragging="armed" | "over"` on the frame. The area is the composer itself, or with `dropZoneScope="page"` (or `globalDrop`) the whole window (`useWindowFileDrag`, the side panel dropzone's signal); the drop still lands on the composer only, unless `globalDrop`.
  - **`ActionMenu`: no focus return after a click elsewhere** — closed by a pointer outside, the menu no longer focuses its ⋯ trigger again (no stray focus ring, and a host's focus-driven extras such as a hover preview close); Esc and a chosen item still return focus.
  - **`InlineCitationCardTrigger`: `align-[2px]`** — the 20px chip sits centred on the capitals beside it instead of 2px low.
  - **Combobox** keeps its `--combobox-open-radius` from 0.60.0.

- **0.60.0** — Breaking: the Style switch is removed (KI-931, ChatGPT-style sidebar redesign for JustRAG).

  - **Breaking: one Style.** `UiShapeProvider`, `useUiShape`, `UiShape`, `UiShapeContextValue`, `UiShapeProviderProps` and `PromptInputShape` are gone, and so are the `shape` props of `PromptInput`, `SidebarCard`, `SidebarAction`, `SidebarRailItem`, `SidebarUserMenu` and `SettingsDialog`; `<html data-ui-shape>` is no longer written. The `--ui-radius-*` tokens are fixed: `--ui-radius-row` / `--ui-radius-control` 10px, `--ui-radius-card` = row, `--ui-radius-box` 1rem, `--ui-radius-tile` 5px; `--radius-action` and `--radius-field` follow `--ui-radius-control`. Pills stay where they are a shape of their own: the composer, prompt chips, filter chips and `AppShellLayout`'s bar search (the slot re-points `--ui-radius-control`). `AppearanceProvider` moved to `appearance-provider.tsx` and keeps its `storageKey` default `ui-shape`, so stored contrast and accent survive.
  - **Contrast `medium`.** `ContrastChoice` / `ResolvedContrast` gain `medium`; `AppearanceSettings` reads System / Standard / Mittel / Hoch (`contrastMedium` label; `contrastNormal` „Standard", `contrastMore` „Hoch").
  - **Tokens.** New `--color-canvas` (the main column: white; the side-panel grey from contrast `medium` up, light scheme only) and `--color-sidebar` (side panels: `--p-gray-25`; black in dark). New primitive `--p-gray-25` `#fcfcfc` (`--p-gray-50` removed) for background / surface / surface-bright. `--color-brand` follows `--color-primary`, so the logo badge takes the accent colour.
  - **Sidebar rows (ChatGPT style).** `NavItem`, `SidebarCard`, `SidebarAction`, `SidebarRailItem` and the `SidebarUserMenu` trigger are flat 38px / 36px rows on the row radius: active = `primary` at 10 % with primary text, hover and an open ⋯ menu = `surface-container-low`, ticked in a delete selection = `error` at 10 %; the ⋯ menu reveals on hover / focus (`revealOnHover`), and an openable row is one pointer target. `SidebarCard` `iconText` is a grey 30 × 20 badge; `SidebarCardList` takes `iconSlot`. `SidebarPanel` orders head → nav → title label.
  - **Shell.** `AppShell`'s bar and `SidePanel`'s header row are `h-14` (56px; was 64px — JustRAG's toast offset is now `top: 68px`); the shell paints `bg-canvas`, side panels `bg-sidebar`; the bar has no fill of its own. The side-panel toggle is a 36px ghost square; the collapsed rail pads `py-2` to match the `p-2` nav.
  - **Menus, dialogs, controls.** `DropdownMenu`, `Select` and `ContextMenu` panels on the box radius with row-radius items (highlight `surface-container-low`, destructive `error` at 10 %); `DropdownMenuSub` / `SubTrigger` / `SubContent` exported; `ActionMenuItem` gains `onSelect`, `submenu` and `checked`. `SelectTrigger` `variant` `field` (default) / `ghost`, `SelectTriggerProps` exported. `Dialog`: box radius, close button is a ghost icon button, 17px title. `SegmentedControl` is a quiet track with a raised chip. `Button` ghost hovers `surface-container-low`; no underline on link-like buttons. `Combobox`: the open field and its portalled panel share one radius (`--combobox-open-radius`, set by the bar search).
  - **Stories / tests.** The Storybook `Stil` toolbar is gone, the `Kontrast` toolbar has `Mittel`; story and unit expectations follow the new geometry (56px bar, 10px field radius, flat rows).
  - **For consumers raising their pin.** Remove every `useUiShape` / `UiShapeProvider` / `shape=` use; an app-wide wrapper keeps `AppearanceProvider`. Offer the `medium` contrast where the app has its own contrast control.

- **0.59.1** — Type fix only.

  - **Fix: `ReasoningContent` accepts any `children`.** Its type still said `string`, a leftover of the streamdown renderer the import dropped, so a consumer rendering its own Markdown inside it failed to type-check; it renders `ReactNode` as before.

- **0.59.0** — Additive; nothing removed or renamed.

  - **Dependencies.** Two new: `@radix-ui/react-collapsible` and `@radix-ui/react-use-controllable-state` (for `Collapsible`, `Reasoning`, `ChainOfThought`, `Task` below).
  - **Feature: AI display components `Reasoning`, `ChainOfThought`, `Task`** (KI-916). Imported with the AI Elements CLI (`npx ai-elements@latest add reasoning|chain-of-thought|task`) from `https://elements.ai-sdk.dev/api/registry/{reasoning,chain-of-thought,task}.json`; for JustRAG's reasoning block and trajectory panel. Structure, behaviour, props and markup are AI Elements' own. Changed in the import, and only this:
    - Colours re-pointed to JLU tokens (COMPONENT_GUIDELINES.md mapping table); imports relative, files flat in `src/components`.
    - The registry's `shimmer` and `badge` are not installed: `Reasoning` uses the DS `Shimmer`, `ChainOfThoughtSearchResult` the DS `Badge` (`tone="secondary"` for AI Elements' `variant="secondary"`).
    - No `streamdown` (or `motion`): `ReasoningContent` renders its string as given.
    - Default labels in German („Denke nach …", „Nachgedacht für N Sekunden", „Nachgedacht für ein paar Sekunden", „Gedankengang").
    - `useReasoning` and the Reasoning context moved to `reasoning-context.ts`, which the react-refresh lint rule requires.
  - **Fixes on top of the AI Elements import** (deviations from upstream, one per defect):
    - `TaskTrigger`: the default row is a native `<button type="button">`, so it is focusable and Enter/Space toggle it; custom `children` still slot in.
    - `Reasoning`: it auto-opens only when a stream starts, so a user or controlled close during the stream sticks.
    - `Reasoning`: a user toggle after a stream (trigger or `useReasoning().setIsOpen`) cancels that stream's auto-fold, so a close-and-reopen in the following second no longer folds again.
    - `Reasoning`: `duration` 0 reads „Nachgedacht für weniger als 1 Sekunde" instead of the thinking shimmer; 1 reads „Nachgedacht für 1 Sekunde".
    - `ChainOfThoughtHeader`: its `aria-controls` now names the actual `ChainOfThoughtContent` element (one id shared through the context).
    - `ChainOfThoughtHeader`: `asChild` removed from the props and ignored at runtime (the Slot threw on its three children).
    - `ChainOfThoughtStep` `pending`: the label keeps `on-surface-variant` (upstream's 50 % was 2.49:1 light / 3.59:1 dark); only the icon dims to `outline`.
    - `ReasoningTrigger`: `asChild` removed from the props and ignored at runtime, as on `ChainOfThoughtHeader` (without children the Slot threw on icon, label and chevron).
    - `TaskTrigger`: `asChild` removed from the props and forced after the spread, so `asChild={false}` can no longer nest the default button inside a second one; custom `children` slot in as before.
    - Focus ring: the default `TaskTrigger` button, `ReasoningTrigger` and `ChainOfThoughtHeader` take `Button`'s focus-visible ring (`ring-2 ring-focus-ring`, offset 2 on `surface`) and `rounded-action`.
  - **Feature: `Collapsible`** (`CollapsibleTrigger`, `CollapsibleContent`). shadcn/ui's `collapsible`, imported with the shadcn CLI, on `@radix-ui/react-collapsible` instead of the unified `radix-ui` package.
  - **Exports.** `useReasoning` and the `*Props` type of every AI Elements part.
  - **Stories.** `Components/Collapsible → Default`; `Components/Reasoning → Streaming`, `Done`, `DoneDark`, `Collapsed`, `LiveCycle` (a simulated 1.2 s stream through open → duration → fold); `Components/ChainOfThought → MixedSteps`, `MixedStepsDark`, `Collapsed`; `Components/Task → WithFiles`, `WithFilesDark`. `MixedSteps`/`MixedStepsDark` check every step label at 4.5:1 or more; `WithFiles` toggles the trigger with Enter. `KeyboardFocus` (Reasoning, ChainOfThought, Task) tabs to the trigger with the real keyboard and checks that its computed ring equals a `Button`'s.
  - **For consumers raising their pin.** JLURAG can replace its hand-built reasoning block with `Reasoning` and its trajectory panel with `ChainOfThought`/`Task` (KI-912).
  - **Dependencies (KI-921).** One new: `@radix-ui/react-separator` (for `Separator` below; pinned to the 1.1 line, which shares the installed `@radix-ui/react-primitive`).
  - **Feature: AI message components `Message`, `Sources`** (KI-921). Imported with the shadcn CLI (`npx shadcn@latest add <url>`) from `https://elements.ai-sdk.dev/api/registry/message.json` and `https://elements.ai-sdk.dev/api/registry/sources.json`; for JustRAG's answer footer (action row, branch switcher, sources). Structure, behaviour, props and markup are AI Elements' own. Changed in the import, and only this:
    - Colours and radii re-pointed to JLU tokens (COMPONENT_GUIDELINES.md mapping table); imports relative, files flat in `src/components`.
    - The registry's `button`, `tooltip` and `collapsible` are not installed: `Message` uses the DS `Button` and `Tooltip`, `Sources` the DS `Collapsible`. AI Elements' `size="icon-sm"` is the DS `size="icon"` (the DS Button has no `icon-sm`).
    - No `streamdown` (and none of the four `@streamdown/*` plugins): `MessageResponse` renders its children in a `<div>` with AI Elements' class list; its memo compares `children` only (upstream also compared streamdown's `isAnimating`).
    - Default labels in German („Vorherige Version", „Nächste Version", „N von M", „N Quellen verwendet").
  - **Fixes on top of the AI Elements import** (KI-921; deviations from upstream, one per defect):
    - `MessageAction`: with only a `tooltip`, the tooltip names the button and no longer also describes it (it was announced twice); a distinct `label` keeps the tooltip as the description.
    - `MessageAction`: the type requires `label` or `tooltip` (a button without either had no name).
    - `MessageBranchSelector`: the group is named „Versionen" (override with `aria-label`).
    - `MessageBranchPage` is a polite, atomic live region; `MessageBranchPrevious`/`Next` are named by the version they go to („Nächste Version (2 von 3)", wrapping like the buttons).
    - `MessageBranchSelector`: Previous/Next keep the DS icon Button's round shape and focus ring (upstream's re-rounding lost to `ButtonGroup`'s squared inner corners and left half-pills).
    - `MessageBranchContent`: unkeyed branch children get index keys, and its props (id, handlers, `className`) go to the shown branch only, not to every wrapper.
    - `MessageBranchContent`: the branch list is updated before paint and on every change of the children, so the selector is there on the first frame; a current index past a shrunk list shows the last branch, but before the count is known (server render, first client render) the requested `defaultBranch`/`branch` is shown, not branch 0.
    - `MessageResponse`: a plain `memo`, so a changed `className` or other prop re-renders (upstream compared `children` only).
    - `SourcesTrigger`: the label is a `<span>` (a `<p>` is not allowed inside a `<button>`); „1 Quelle verwendet" for one source.
    - `SourcesTrigger` and `Source`: the Button focus ring (`ring-2 ring-focus-ring`, offset 2 on `surface`, `rounded-action`); the trigger recolours to `primary-hover` on hover and its chevron turns when open (`motion-reduce:transition-none`).
    - `Sources`: typed as the Collapsible root, so `open` / `defaultOpen` / `onOpenChange` type-check (they already worked at runtime).
    - `Source`: a visually hidden „(öffnet in neuem Tab)" in the link name while it opens a new tab (not with an overriding `target`).
    - `SourcesTrigger` and `MessageBranchPage` stay on one line in a narrow toolbar (`whitespace-nowrap`; the trigger `shrink-0`).
    - `ButtonGroup`: `data-orientation` is set for the default `horizontal` too.
    - `ButtonGroupText`: the Button typography (`font-label-sm text-label-sm`) instead of `text-sm font-medium`.
    - `MessageAction`: its tooltip uses the inverse surface (`bg-inverse-surface text-inverse-on-surface`) instead of the DS Tooltip's primary, so it stays visible over a primary user bubble (owner decision: message actions only; the DS `Tooltip` is unchanged).
    - `MessageBranchPage`: `format(current, total)` replaces the default „N von M" (1-based), for a UI in another language.
    - `Source`: `newTabLabel` replaces the hidden „(öffnet in neuem Tab)", for a UI in another language.
    - `MessageBranchPrevious` / `MessageBranchNext`: `formatLabel(target, total)` replaces the default name „Vorherige/Nächste Version (N von M)" (1-based target), for a UI in another language.
    - UA-margin contract (Foundations/UA-Margin-Reset → `AiComponentsDoNotMove`): text elements the AI components render themselves keep no margin under a consumer's `@layer base { p { margin: revert } }` — the `MessageAction` tooltip `<p>` and the `ChainOfThoughtImage` caption get `m-0`; `ReasoningTrigger`'s default labels and its `Shimmer` („Denke nach …") are `<span>`s (a `<p>` is not allowed inside its `<button>`). Covers the KI-916 components too.
  - **Consumer-driven addition: controlled branches** (KI-921, for JustRAG KI-920, which renders only the current branch of a server-side message tree). `MessageBranch` takes `branch` (controlled index, with the existing `onBranchChange`) and `totalBranches` (the count, given instead of rendering every branch; `MessageBranchContent` then shows all its children as the current branch, in one wrapper). Without them the behaviour is AI Elements'.
  - **Known, left as upstream:** `MessageContent`'s `overflow-hidden` can clip focus rings of focusable answer content; the `is-user:dark` class is a no-op (the DS has no `is-user` variant); `SourcesContent`'s `animate-*`/`slide-*` classes are no-ops (no tw-animate-css); `ButtonGroupSeparator` (`outline-variant`) is barely visible on the surface and on secondary buttons.
  - **Feature: `ButtonGroup`** (`ButtonGroupText`, `ButtonGroupSeparator`, `buttonGroupVariants`) and **`Separator`**. shadcn/ui's `button-group` and `separator` (`https://ui.shadcn.com/r/styles/new-york-v4/{button-group,separator}.json`), installed by the shadcn CLI as registry dependencies of `message`. On `@radix-ui/react-slot` and `@radix-ui/react-separator` instead of the unified `radix-ui` package; `cn` from the DS utils instead of the npm package `cn` the CLI installed; `buttonGroupVariants` moved to `button-group-variants.ts`.
  - **Exports.** The `*Props` type of every `Message` and `Sources` part; `MessageBranchProps` gains `branch` and `totalBranches`.
  - **Stories.** `Components/Message → ActionsRow`, `ActionsRowDark` (actions with tooltips), `ToolbarWithBranches`, `ToolbarWithBranchesDark` (toolbar with branch selector), `BranchSelectorShape` (shape and focus ring equal a DS icon Button), `NarrowToolbar` (one-line labels at 360px), `TooltipOnPrimaryBubble`, `TooltipOnPrimaryBubbleDark` (action tooltip over a primary bubble, ≥ 4.5:1); `Components/Sources → Closed`, `Open`, `ClosedDark`, `OpenDark`, `KeyboardFocus` (Button ring on trigger and links), `HoverAndChevron`; `Components/ButtonGroup → Default`, `WithTextAndSeparator`, `Vertical`, `DefaultDark`; `Components/Separator → Horizontal`, `Vertical`.
  - **Dependencies (KI-921, context menu).** One new: `@radix-ui/react-context-menu`, pinned to 2.3.3, whose internal Radix deps (`react-menu` 2.1.20, `react-primitive` 2.1.7, …) are the ones `@radix-ui/react-dropdown-menu` already installed.
  - **Feature: `ContextMenu`** (all 15 parts exported; KI-921, owner request: message actions from a long-press on mobile). shadcn/ui's `context-menu`, imported with the shadcn CLI (`npx shadcn@latest add context-menu`, `https://ui.shadcn.com/r/styles/new-york-v4/context-menu.json`). Structure, behaviour, props and markup are shadcn's own. Changed in the import, and only this: colours and radii re-pointed to JLU tokens (COMPONENT_GUIDELINES.md mapping table: `accent` → `surface-container-high`, `popover` → `surface-container-lowest` + `shadow-overlay`, `destructive` → `error`, `muted-foreground` → `on-surface-variant`, `border` → `outline-variant`, rows `rounded-action`, popups `rounded-xl`); `@radix-ui/react-context-menu` instead of the unified `radix-ui`; `cn` from the DS utils instead of the npm package `cn` the CLI installed. Stories `Components/ContextMenu → MessageActions`, `MessageActionsDark` (right-click and long-press open it), `KeyboardTrigger` (Tab + the context-menu key), `StyleParity`, `StyleParityPill`, `StyleParityDark` (radii equal DropdownMenu, destructive highlight ≥ 4.5:1).
  - **Fixes on top of the context-menu import** (KI-921; deviations from upstream, one per defect):
    - `ContextMenuTrigger`: keyboard path documented and tested: with `asChild` a consumer's focusable element is the trigger, so Tab reaches it and the context-menu key (Shift+F10 on Windows/Linux) opens the menu; the upstream `<span>` stays the default. Never make the context menu the only way to an action.
    - `ContextMenuTrigger`: `pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]`, so a touch long-press opens the menu without starting a text selection or the iOS callout; a mouse still selects text; override via `className`. On-device (iOS) check still open.
    - `ContextMenuItem` `destructive`: the highlight uses `error-container` / `on-error-container` (they adapt to dark) instead of `bg-error/10` plus a manual `dark:…/20`; upstream's light highlight measured 3.25:1.
    - Popup and rows follow the app Style like DropdownMenu (`--ui-radius-box`, `--ui-radius-control`), in the rounded and the pill shape.
    - Disabled items dim to `opacity-60`, like DropdownMenu (upstream 50).
    - `ContextMenuSubTrigger`: `gap-2` between icon and label, like `ContextMenuItem` (upstream had none).
  - **Dependencies (KI-923).** One new: `vaul` 1.1.2 (for `Drawer`), externalised in the library build like the Radix packages; it uses the installed `@radix-ui/react-dialog`.
  - **Feature: `InlineCitation`, `Drawer`** (KI-923, JustRAG's source display). Imported with the shadcn CLI from `https://elements.ai-sdk.dev/api/registry/inline-citation.json` and `https://ui.shadcn.com/r/styles/new-york-v4/drawer.json`. Changed in the import: tokens re-pointed (`accent` → `surface-container-high`, `muted` → `surface-container` / `on-surface-variant`, `background` → `surface-container-lowest` like the DS Dialog, `bg-black/50` → `bg-scrim/50`); `cn` from the DS utils (the CLI installed the npm package `cn`, reverted); the registry's `badge`, `button`, `hover-card` not overwritten; **the `carousel` registry dependency and the five `InlineCitationCarousel*` parts are not shipped** (one source per chip; no `embla-carousel-react`); own text elements get `m-0`.
  - **Fixes on top of the InlineCitation / Drawer import** (KI-923; deviations from upstream):
    - `InlineCitationCard`: the DS `Popover` with hover intent instead of the HoverCard (hover only, no keyboard or touch path): `openDelay` 300 ms, `closeDelay` 150 ms so the pointer can travel chip → card; click / Enter pins the card and moves focus into it (a hover preview does not take focus); Esc closes and returns focus to the chip; controlled via `open` / `onOpenChange`.
    - `InlineCitationCardTrigger`: a real `<button>` instead of the Badge (`aria-expanded` from the Popover, name via `aria-label`, Button focus ring); the number goes in as children (no brackets; upstream's hostname label stays the fallback for `sources`); `openOnHover={false}` turns the hover intent off (click/Enter only); 20 px high, 11 px/600, a fixed 4 px radius (`rounded`, a small square in both Styles, so it never turns into a pill inside running text); `primary-fixed` / `on-primary-fixed-variant` at rest, `primary` / `on-primary` while open.
    - `DrawerContent`: the grab handle is `outline-variant` (upstream `muted` is near-invisible on the sheet) and `aria-hidden`; the sheet carries `shadow-modal` and a border.
    - Stories `Components/InlineCitation → DesktopPopover`, `DesktopPopoverDark` (table excerpt with marked spans, two actions); `Components/Drawer → MobileSourceSheet` (scrim, handle, ✕ closes, every button ≥ 44 px). Behaviour tests in `inline-citation.test.tsx`.
  - **For consumers raising their pin.** JLURAG can build its answer footer from `MessageActions`/`MessageAction`, `MessageBranch*` and `Sources` (KI-920).

- **0.58.0** — Additive; nothing removed or renamed, and every existing card renders as before.

  - **Feature: `SidebarCard muted`.** A greyed-out card for an item that is there and fully usable but currently left out of something (a source excluded from the chat): the icon tile and the text column (title and meta) take `opacity-50` — the same strength as a muted `SidebarRailItem`, so a collapsed and an expanded list agree — while checkbox, `extra` and the actions menu keep full strength, since they still work. Not a disabled state: clicks, focus and the menu are unchanged. The card carries `data-muted`. Story `Components/SidebarCard → Muted`.
  - **Feature: delete selections in the error colour** (`CheckboxTone`, `SidebarSelectionTone` exported). `Checkbox tone="destructive"` ticks in `error`/`on-error` instead of primary (ignored when `locked`). `SidebarCard selectionTone="destructive"` marks a ticked card in selection mode with `border-error bg-error/10` (new `sidebarCardVariants` state `marked`) and gives its checkbox the destructive tone — for a selection that is about to be removed; pair it with a `ghost-destructive` action in the `SidebarSelectionBar`. The default tone is unchanged. Story `Components/SidebarCard → DeleteSelection`; `SidePanels` now shows its chat delete selection this way.

- **0.57.1** — Nothing removed or renamed; no export, prop or default changed. The attachment chip and the chip `×` change their look. The entries:

  - **Rule: delete and remove actions always use a destructive `Button` variant.** `ghost-destructive` in dialog footers, toolbars and rows, `destructive-outline` for a secondary danger, `destructive` for the confirm step — never `ghost`/`outline` with a trash icon. In §4, COMPONENT_GUIDELINES.md („Delete and remove actions") and the new MDX page `Components/Button`. The Button variant lists in both docs now name all nine variants and the `field` size.
  - **Stories.** `Components/Button → Delete Actions` (the three placements) and `Components/SettingsDialog → Delete In Footer` (delete left next to the status, Abbrechen/Speichern right, a `destructive` confirm step). Both check the computed colours against the `--color-error` tokens; the footer story also checks the positions.
  - **Audit.** Stories that showed delete or revoke on a neutral variant now use `ghost-destructive`: `SidebarCard` (selection bar), `ContentPanel → Settings Editor`, `Tooltip → Disabled Trigger`, `Table` („Widerrufen").
  - **For consumers raising their pin.** JLURAG's `KbSettingsDialog` footer „Löschen" moves from `variant="ghost"` to `variant="ghost-destructive"`.
  - **Fix: the remove `×` is red.** On `PromptInputAttachment` it uses `ghost-destructive` (red `×`, error container on hover; still shown only on hover or focus). On `TokenInputChip` the raw button is `text-error` and fills red on hover (`bg-error` + `text-on-error`) in every tone — an error-container hover would vanish on the error chip, whose own background it is. Stories `Components/TokenInput → Remove Is Red` / `→ Remove Is Red Dark` (resting colour, the hover fill and its ≥ 3:1 contrast against each chip, both themes).
  - **Fix: the attachment preview opens above the chip.** `PromptInputAttachment` passes `side="top"` to its `PromptInputHoverCardContent` (whose own defaults are unchanged), so the preview no longer covers the composer and the suggestions under it; Radix still flips it below when there is no room above.
  - **Fix: the attachment chip's file glyph has no box.** Only an image thumbnail keeps the rounded `bg-surface` frame; the file, spinner and alert glyphs sit on the chip. Stories `Components/PromptInputAttachment → Chip And Preview` / `→ Chip And Preview Dark` (glyph without a box, thumbnail framed, red `×` and its hover, preview above — computed colours against probe-resolved tokens and layout boxes) and `→ Preview Flips Below`.
  - **Test helper: the real pointer.** `src/test/fixtures/real-pointer.ts` hovers with `vitest/browser`'s `userEvent` (Playwright's mouse), so a story can check a CSS `:hover` state — `storybook/test`'s `userEvent` is synthetic and never applies `:hover`. Under Vitest (`import.meta.env.MODE === "test"`) a hover that cannot run — `vitest/browser` not loadable, or the element not matching `:hover` afterwards — throws, so the story fails; only outside Vitest (the Storybook UI) are the hover steps skipped. Pinned by `src/test/fixtures/real-pointer.test.ts`.

- **0.57.0** — Additive; nothing removed or renamed, and an existing `SettingsDialog` renders as before. The 0.57.0 entries:

  - **Feature: `SettingsDialog size="xl"`.** A workspace for editors that are saved explicitly, next to the default 900×640 window for preferences that apply as they change. Full screen below `sm`; from `sm` a fixed 1120×860, capped by the viewport. `data-size` on the dialog.
  - **Feature: `SettingsDialog fitTo`** (with `size="xl"`). A ref to the element whose box the dialog covers from `sm` — typically the page's content area — 16px inside it, so the dialog spans that region while the overlay still dims and disables the whole page. A box narrower than 960px (a content column between two sidebars on a smaller screen) is outgrown: the dialog is 960px wide, centred on the box. On every side it stays 16px inside the window, so a footer can never be pushed out of reach. Measured when the dialog opens and again on resize and scroll (internal `useElementBox`, `src/lib/use-element-box.ts`, not exported). `data-fitted` while fitted.
  - **Feature: `SettingsDialog footer`.** Actions under the section pane, outside its scroll, above a rule — status left, Abbrechen/Speichern right. Omit it for settings that apply as they change.
  - **`AppShell`: `data-slot="app-shell-content"`** on the desktop content column (top bar plus `<main>`), the region a consumer passes to `fitTo`. Desktop arrangement only; below `lg` an `xl` dialog is full screen anyway.
  - **Stories.** `Components/SettingsDialog → Workspace` (`size="xl"`, `fitTo` next to a fake sidebar, `footer`). Tests cover the fitted geometry (wide box, narrow box outgrown and centred, clamped to the window on all four sides, measured on open), the footer slot and `fitTo` being ignored at the default size.
  - **For consumers raising their pin.** JLURAG's „Thema-Einstellungen" moves onto `SettingsDialog size="xl"` with `fitTo` the shell's content column and a `footer`.

- **0.56.0** — Breaking for consumers of `Combobox`: one look, one prop less, and the chips field is its own component; plus palette widths in the app bar and a panel footer. The 0.56.0 entries:

  - **Breaking: the single panel is the only `Combobox` look.** Field and open list always read as one surface — one border, one outer radius, one shadow, no gap, a single divider — for `ComboboxInput` and the chips field (now `TokenInput`, below). The separate floating list (the old default, `layout="popover"`) is gone, and with it the **`layout` prop** on `Combobox` and the exported **`ComboboxLayout`** type. Migration: drop `layout="panel"`; a combobox that passed nothing changes from the floating list to the panel. As in 0.53.0's `"panel"`, the list is exactly as wide as the field (a width utility in `ComboboxContent`'s `className` is ignored, `align` makes no visible difference) and always opens below it (`side`, `sideOffset` and `avoidCollisions` are overridden). `ComboboxInput`'s `variant="inline"` / `"title"` is now unsupported in every `Combobox` (the panel needs the framed field); before, only `layout="panel"` excluded it. The panel element's `data-layout` attribute is replaced by `data-slot="combobox-content"`. Focus, keyboard, ARIA and dismissal behaviour are unchanged.
  - **Stories.** `Components/Combobox` keeps three: `Default` (client filtering and palette rows in the app bar's search slot; keyboard, click, filter, Escape and pointer checks as steps of one play function, plus the joined geometry and the 64px bar), `Chips` (renamed from `ChipsAddMembers`; moved again by the split below, now `Components/TokenInput → Chips`) and `Invalid` (pill Style). Removed: `ClientFiltered`, `KeyboardNavigation`, `EscapeCloses`, `ClickSelectKeepsFocus` (merged into `Default`), `OutsideClickCloses`, `BlurCloses`, `ServerGroupedAsync`, `InAppShellSearch`, `ChipsInvalid`, `SinglePanelSearch`, `SinglePanelSearchPillDark`, `SinglePanelClosedMatchesField`, `SinglePanelChips`, `SinglePanelInvalid`. Their checks moved into the three stories (`SinglePanelClosedMatchesField`'s closed-field comparison now runs in `Invalid`, against a plain `Input`) or are covered by `combobox.test.tsx` (blur, server mode) — with one exception, dropped by decision: `SinglePanelSearchPillDark`'s dark-theme run; no story renders the open panel in the dark theme any more.
  - **Feature: the open search widens, command-palette style.** Two CSS custom properties on any ancestor size the search field, `ComboboxInput` (only it — `TokenInput` ignores both, so a chips field keeps its container's width open and closed): `--combobox-width` (closed, capped by the container, centred; unset = the container's full width as before) and `--combobox-open-width` (the width the field grows to while its list is open; capped by the nearest inline-size container and by the viewport minus both 24px gutters; never narrower than the closed field; unset = no growth). The growth is an overlay centred on the field — neighbours, the row and its height do not move — and field and panel stay one surface at the grown width. Not animated, so there is no motion for `prefers-reduced-motion` to reduce. Both Styles. `ComboboxContent` now forces `updatePositionStrategy="always"` (the panel follows the field per animation frame while open): with Radix's default the growth made Chromium report "ResizeObserver loop completed with undelivered notifications" in 5 of 25 story runs.
  - **`AppShellLayout`: the search slot is a palette.** The slot sets `--combobox-width: 24rem` and `--combobox-open-width: 40rem`, so a `Combobox` there is narrower than the 28rem slot while closed and widens to 40rem (at most the bar row's content box) while open, centred on the bar and painted over the side regions. The bar row is an inline-size container (`@container`) for that cap; it gains layout containment (a containing block for `position: fixed` descendants, a stacking context) — nothing the template renders depends on either. Slot sizing, centring, the side floors and the 64px bar are unchanged; a plain `Input` in the slot still fills it.
  - **Feature: `ComboboxFooter`** (`ComboboxFooterProps`, `ComboboxFooterLabels` exported). The palette's last row: the context (`children`, e.g. scope + „Alle Seiten") on the left, the key hints `↵` Öffnen, `↑` `↓` Navigieren, `esc` Schließen on the right (`labels` override the German words), under a full-width `outline-variant` divider on the panel surface. Place it in `ComboboxContent` after `ComboboxList` (not inside — a listbox owns only options). Never focusable; the hints are `aria-hidden` (they restate what the combobox role announces), the context is ordinary text. It alone does not show the panel's list part, so an empty result without `ComboboxEmpty` still collapses to the framed field. In a footer narrower than 28rem (a narrow field, a phone) the hints drop their words and keep the keys; if the keys do not fit either, they wrap onto a second line instead of being clipped.
  - **Stories.** `Default` now also checks the closed width (24rem, at most the slot, centred), the grown width against min(40rem, bar row content, viewport − 48px), no movement of the row, slot and side regions, the field painted over a label and a positioned header action, the bar-row cap with a 200rem request, and the footer (outside the listbox, nothing focusable, hints hidden, divider edge to edge). `Chips` checks that nothing grows without the variables (the dialog case); `Invalid` grows the `ComboboxInput` to 32rem in the pill Style and checks the viewport-minus-gutters cap and that a footer alone keeps the list part closed. The chips-field check under both variables (32rem open, 16rem closed — its container's width, exactly its closed box while open, the field below it unmoved) moved with the split to `Components/TokenInput → Invalid`. `Default` also opens 16rem and 8rem panels: every hint stays inside the footer and the panel border (one line at 16rem, wrapped at 8rem).
  - **Breaking: the chips field is its own component, `TokenInput`** (`TokenInputProps`, `TokenInputChip`, `TokenInputChipProps`, `TokenInputChipLabels`, `TokenInputChipTone` exported). Several removable values in one wrapping field is a different pattern from the single-line search, and every `Combobox` feature since 0.48.0 had to special-case it. **Removed** from the Combobox family: `ComboboxChipsInput`, `ComboboxChip`, `ComboboxChipsInputProps`, `ComboboxChipProps`, `ComboboxChipLabels`, `ComboboxChipTone`. `Combobox` is single-line only. Behaviour, keyboard, ARIA and look are unchanged — except a field rendered without suggestions (no `ComboboxContent` before, no `suggestions` now), which now stays closed: before, typing set `aria-expanded="true"` and an `aria-controls` to a listbox that did not exist, and dropped the frame's border, ring and bottom corners with no panel to replace them. Without suggestions, open requests are ignored — not stored, and `onOpenChange(true)` is not reported — so suggestions that arrive later show at the next keystroke. Otherwise `TokenInput` renders the same `Combobox` root and `ComboboxContent` panel underneath (one listbox and keyboard model, shared through the internal `combobox-context.ts`), with the joined panel at the field radius, no palette growth and no footer. Two DOM details changed: the frame's `data-slot` is `token-input` (was `combobox-chips-input`) and a chip's `token-input-chip` (was `combobox-chip`). Migration — the root and the field become one element, the panel content moves into the `suggestions` slot, the chips stay children:
    ```tsx
    // before
    <Combobox shouldFilter={false} open={open} onOpenChange={setOpen}>
      <ComboboxChipsInput aria-labelledby={id} value={q} onValueChange={setQ} onCommit={add} onRemoveLast={pop}>
        {chips.map((c) => <ComboboxChip key={c.id} label={c.name} tone={tone(c)} onRemove={() => remove(c.id)} />)}
      </ComboboxChipsInput>
      <ComboboxContent>
        <ComboboxList>{/* ComboboxItem … */}</ComboboxList>
      </ComboboxContent>
    </Combobox>
    // after
    <TokenInput
      shouldFilter={false} open={open} onOpenChange={setOpen}
      aria-labelledby={id} value={q} onValueChange={setQ} onCommit={add} onRemoveLast={pop}
      suggestions={<ComboboxList>{/* ComboboxItem … */}</ComboboxList>}
    >
      {chips.map((c) => <TokenInputChip key={c.id} label={c.name} tone={tone(c)} onRemove={() => remove(c.id)} />)}
    </TokenInput>
    ```
    Type renames: `ComboboxChipTone` → `TokenInputChipTone`, `ComboboxChipLabels` → `TokenInputChipLabels`, `ComboboxChipProps` → `TokenInputChipProps`, `ComboboxChipsInputProps` → `TokenInputProps` (now also carries the root props and `suggestions`). Stories: `Components/TokenInput` → `Chips` and `Invalid` (pill Style; error border, 8px panel, no growth under both palette variables); `Components/Combobox → Chips` is gone and `Components/Combobox → Invalid` covers only `ComboboxInput`. Tests moved from `combobox.test.tsx` to `token-input.test.tsx`, plus eight for the root props, the `suggestions` slot (no panel and a closed field without it; requests ignored without it, so suggestions given after a commit wait for the next keystroke; a list that lost its suggestions does not come back open after a commit) and the ref.
  - **For consumers raising their pin.** JLURAG's `MembersModal` migrates to `TokenInput` (the change above; `ComboboxChipTone` → `TokenInputChipTone`). JLURAG's `GlobalSearch` drops `layout="panel"` (where it passes it), and its `ComboboxContent` width `className`/`align` have no effect; `MembersModal`'s chips field changes from the floating list to the panel and moves to `TokenInput` (below). In the shell header and the workspace bar (`AppChrome`, `WorkspaceSearch` — both in `AppShellLayout`'s search slot) the field becomes 24rem closed and 40rem open with no code change; `WorkspaceSearchField`'s `w-full` wrapper is unaffected (the variables inherit through it). `MembersModal`'s chips field never narrows or grows — `TokenInput` ignores the variables wherever it sits. A `ComboboxFooter` is opt-in.

- **0.55.0** — Additive; nothing removed or renamed, and existing attachment chips render as before. The 0.55.0 entries:

  - **Feature: upload status on `PromptInputAttachment`** (`PromptInputAttachmentStatus` exported). `status="uploading"` puts a spinner in place of the file glyph, dims the chip and sets `aria-busy`; `status="error"` tones the chip `error` (border, text, alert glyph). `statusMessage` says what the status means in the consumer's language: it is read out with the chip (visually hidden after the name) and shown above the preview in the hover card — the upload error goes there. Defaults "Uploading" / "Upload failed". No status = the plain chip, unchanged. For a consumer that handles a file before the message is sent (JustRAG uploads chat attachments as they are attached). Story `Components/PromptInputAttachment → Upload Status`.
- **0.54.0** — Additive; nothing removed or renamed, and existing tables and checkboxes render as before except for one header rule (below); two prompt-input fixes change only the empty composer with a long placeholder and unbroken text runs. The 0.54.0 entries:

  - **Feature: column groups in `Table`** (`TableHeadProps`, `TableCellProps`, `TableCellWrap` exported). `TableHead group` is a column-group heading (spans its columns via `colSpan`, `scope="colgroup"` unless set): centred, semibold, its label underlined in `primary`. `divider` on `TableHead` and `TableCell` draws a leading `outline-variant` rule, the boundary between two groups. Story `Components/Table → GroupedColumns`.
  - **Feature: `wrap` on `TableHead` and `TableCell`.** `"anywhere"` (default, unchanged: `wrap-anywhere`) or `"words"` (`wrap-break-word`: breaks only between words, a single word longer than the column still breaks) — for headers and short labels, where a mid-word break reads worse than a slightly wider column.
  - **Fix: `TableHeader` draws its rule under the last header row only.** A header with two rows (a group row above the column row) had a line between the rows too. A single-row header is unchanged.
  - **Feature: `Table density`** (`TableDensity` exported). `"default"` (unchanged) or `"compact"` for dense matrices that must fit a narrow column: `text-xs`, 32px header row, `p-1.5` cells, a smaller group heading and caption. Set once on `Table`; `TableHead`, `TableCell` and `TableCaption` read it through context, so call sites need no font-size or padding class. The `<table>` carries `data-density`. Story `Components/Table → GroupedColumnsCompact`.
  - **Feature: muted columns in `Table`** (`TableMutedEdge` exported). `muted` on `TableHead`/`TableCell` marks a column that is shown but not editable here (e.g. a role that always has every right): a `surface-container` band behind the content and `on-surface-variant` text. `mutedEdge="top"` on the header cell and `"bottom"` on the last body cell round the band's ends; between them the band runs over the row rules, so the column reads as one band (neighbouring muted columns keep a 4px gap). `mutedJoin` (`TableMutedJoin`: `"start" | "middle" | "end"`, set on every cell of each joined column) makes adjacent muted columns ONE band: no inset and no rounding where they meet, rounded only at the band's outer corners. Sides and corners are logical (start/end), so a joined band mirrors in RTL. `data-muted-join` attribute. The band is a `::before` layer, because `border-radius` does not apply to cells under `border-collapse: collapse`. `data-muted` / `data-muted-edge` attributes. Story `Components/Table → RotatedMatrix`.
  - **Feature: row-group headings in `Table`** (`TableSection` exported). `TableHead section` is the label row that starts a group of rows (e.g. „Quellen in der Sidebar" in a rights matrix): `scope="rowgroup"` unless set (a `rowheader`), `text-xs` uppercase semibold label. Its row takes no hover tint and draws no rule (`TableRow` opts out via `has-[[data-slot=table-section-head]]`, so call sites mark nothing on the row). `section` (`true`): plain label in `on-surface-variant` with space above it (`pt-5`, compact `pt-3`). `section="band"`: the whole row is a full-width `surface-container` band, label in `on-surface`, `data-section="band"`; the band is ONE inset shadow on the row, because Chromium paints a row background cell by cell and leaves 1px hairline seams at fractional column widths. `count` (with `section`): shown after the label in regular-weight `on-surface-variant`, not uppercased, and part of the accessible name after a comma that only screen readers get („Quellen in der Sidebar, 4" — a zero-size inline comma, since `sr-only` is blockified and the name computation would pad it into „… , 4"). A heading cell that spans a muted column covers its band, so to keep muted bands running through a band row, span only the columns before the first muted one and fill the rest with `TableCell`s (muted ones with `muted`/`mutedJoin`): the band row draws them one step darker (`surface-container-high`), so the column band visibly crosses the section band. Give each group its own `TableBody`. Stories `Components/Table → RotatedMatrix` (band sections with counts, joined Besitzer + Admin band) and `RotatedMatrixPlain` (plain sections, separate bands).
  - **Feature: `SegmentedControl` icon + label.** `SegmentedControlOption.showLabel` keeps the label visible next to the `icon` instead of making the segment icon-only: an `inline-flex` segment with the text padding, as tall as a text segment. Icon-only segments (no `showLabel`) are unchanged; the accessible name is the label in every case; `showLabel` without `icon` has no effect. Story `Components/SegmentedControl → IconWithLabel`.
  - **Feature: `Notice`** (new; `NoticeProps`, `NoticeTone`, `noticeVariants` exported). A short static hint: tinted borderless box, optional leading `icon` in an `aria-hidden` 16px slot on the first text line, children as text. `tone`: `neutral` (default, `surface-container` + `on-surface`), `info`, `warning` (the status container token pairs, light and dark). Radius follows the Style (`--ui-radius-box`). No role and no live region by default; `role` and other props pass through to the `<div>`. Named after the app's existing „…Notice" components. Stories `Components/Notice`.
  - **Feature: `SidebarCard` without `onOpen`.** `onOpen` is now optional. Without it the card is display-only (e.g. a source the user may see but not download): the title is a plain `<span>` instead of a button — no button role, not focusable — the card loses its pointer cursor and hover fill and carries `data-static`. Checkbox, `extra`, actions menu, `meta`, `active` and `asChild` wrappers are unchanged; in `selectionMode` a card click still toggles the selection, and without `selectable` (no checkbox) the title stays a button so the toggle keeps a keyboard path. `sidebarCardVariants` gains an `interactive` variant (default `true`, same classes as before). Story `Components/SidebarCard → NotOpenable`.
  - **Feature: `SidebarRailItem interactive={false}`.** A display-only rail entry: a `<span>` (with `role="img"` when it has an `aria-label`/`aria-labelledby`) instead of a button — not focusable, no hover/focus fill, button-only attributes (`type`, `disabled`, `aria-pressed`, …) dropped; `muted`, `active`, `iconText` and Tooltip/HoverCard `asChild` wrappers keep working (the ref then receives the `<span>`). An explicit flag rather than "no `onClick`", because a Tooltip trigger injects its own `onClick`. Default `true`, so existing rail items are unchanged.
  - **Feature: `Checkbox locked`** (`CheckboxProps` exported). A fixed value shown but not changeable here (set by a role or a policy): a neutral grey box instead of the faded `disabled` look, not interactive, announced as disabled, `data-locked` attribute. Give it an accessible name that says why it is fixed. Story `Components/Checkbox → Locked`.
  - **Fix: an empty `PromptInputAdaptiveTextarea` stays on one line.** A placeholder longer than the gap between the controls (a long topic name, a narrow column) made the empty composer switch to two rows, because the probe measured the wrapping placeholder like text (and WebKit leaves the placeholder out of `field-sizing: content` but not out of `scrollHeight`). The placeholder no longer decides the layout: in one-line mode it is cut to its line with an ellipsis, and an empty field moves above the controls only when the gap is narrower than 6em of its font size, where the placeholder then wraps in full. Text that wraps behaves as before. Story `Components/PromptInputAdaptiveTextarea → LongPlaceholder`.
  - **Fix: prompt textareas never scroll sideways.** `PromptInputTextarea` (and so `PromptInputAdaptiveTextarea`) carries `overflow-x-hidden wrap-anywhere`: text always wraps, an unbroken run such as a URL included, so classic always-visible scrollbars (Safari with a mouse) no longer draw a horizontal bar under the text. Vertical scrolling for long drafts is unchanged.
- **0.53.0** — Additive; nothing removed or renamed, and existing comboboxes render as before. The 0.53.0 entries:

  - **Feature: `Combobox layout="panel"`** (KI-888, `ComboboxLayout` exported). Field and open list read as one surface — one border, one outer radius, one shadow, no gap, a single divider — like a command palette growing out of the search field; closed, the field looks as before. Default `"popover"` keeps today's separate floating list. Works with `ComboboxInput` and `ComboboxChipsInput`; focus, keyboard and ARIA behaviour are unchanged, the list stays portalled and `z-50`. In `"panel"` the list is exactly as wide as the field and always opens below it.
  - **Feature: palette rows on `ComboboxItem`** (`ComboboxItemProps` exported): `description` (muted text next to the label) and `shortcutHint` (a right-aligned `Kbd` hint, hidden from assistive tech). With either set, no `value` and a plain-text label, `onSelect` receives and client filtering matches the label alone; a label rendered by a component (or text mixed with one) must pass `value`. Without it, a component label falls back to cmdk's text of the whole row, description included, which cmdk 1.1.1 reads only once the row has rendered: when the list is opened by typing, such a row matches nothing.
- **0.52.0** — Additive; nothing removed or renamed. The 0.52.0 entries:

  - **Feature: `TabsList variant="enclosed"`** (`TabsListVariant` gains `enclosed`): separated tabs like a workbook's sheet tabs, on the panel's own surface. Inactive tabs are light grey boxes (`surface-container-low`, the tone of footers and table headers) on the strip's divider; the active one is the light selection blue (`primary-fixed`, which follows the accent). The divider is an inset line, not a border, so no negative margins are needed and the strip also works inside a clipping or scrolling container. The same APG tablist as the other variants.
- **0.51.0** — Breaking for consumers that render PDFs: one setup line.

  - **Fix: PDF preview blocked by a strict CSP.** Library mode inlined the pdf.js worker as a `data:` URL; pdf.js then started it as a `blob:` worker and, once that failed, imported the `data:` URL on the main thread — both blocked under `script-src 'self'`, so `PdfViewer`, `PdfThumbnail` and `renderPdfFirstPage` failed in production while working in a dev server without CSP. `pdfjs-dist` is now a **peer dependency** and external to the build, and the app passes the worker URL from its own build to the new **`setPdfWorkerSrc`** (README, "PDF components: the pdf.js worker"). It takes a string, so the app's entry chunk still does not import pdf.js. One installed copy serves the API and the worker, so their versions cannot drift. Unconfigured, `loadPdfjs` throws an error naming the missing call.
- **0.50.0** — Additive; nothing removed or renamed. The 0.50.0 entries:

  - **Feature: `ActionMenuItem.badge`**: a short neutral `Badge` at the end of a menu row, e.g. "Admin" on an action only administrators are offered. The item's accessible name becomes "{label} ({badge})"; typeahead still matches the label.
- **0.49.0** — Additive; nothing removed or renamed. The 0.49.0 entries:

  - **Feature: `Breadcrumb`** (`breadcrumb.tsx`): shadcn's Breadcrumb parts, generated with the CLI and normalised (tokens, `@radix-ui/react-slot`, German labels), plus **`BreadcrumbBack`**, the compact "‹ Parent · Level" back link. It is now the default back navigation for a sub-view (a dialog's second view, a sub-page); see COMPONENT_GUIDELINES.md, "Back navigation".
- **0.48.0** — Additive; nothing removed or renamed. The 0.48.0 entries:

  - **Feature: chips mode for the Combobox family** (KI-879). `ComboboxChipsInput` and `ComboboxChip` (+ `ComboboxChipsInputProps`, `ComboboxChipProps`, `ComboboxChipLabels`, `ComboboxChipTone` exported) put several values into one combobox field as chips, e.g. people in an "add members" dialog: avatar chips, a `warning` chip for someone without an account yet, an `error` chip for a value that cannot be resolved, and Tab to take the highlighted suggestion. An extension of `Combobox`, not a second listbox or popover: the suggestions are the existing `ComboboxContent`/`ComboboxList`/`ComboboxItem`. Controlled; resolving typed text is the consumer's job. `ComboboxInput` now shares its text and ARIA handling with the chips input through one internal hook, with no behaviour change.
- **0.47.0** — Additive; nothing removed or renamed. The 0.47.0 entries:

  - **Feature: `Button size="field"`**: the height (50px) and body text of a framed `Input` / `Select`, for a button in the same form row (e.g. "Titel · Rolle · Erstellen"). A fixed height, so the `outline` border does not grow it.
  - **Feature: `TabsList variant="segmented"`** (`TabsListProps`, `TabsListVariant` exported). The same APG tablist with a segmented look: one tinted track, equal-width triggers, the active one a raised `surface-container-lowest` pill with `shadow-card`. A variant of `Tabs`, not a new component: use `SegmentedControl` when the control only sets a value, as before.
- **0.46.0** — Additive; nothing removed or renamed. The 0.46.0 entries:

  - **Feature: chat building blocks.** `Shimmer` (AI working status text),
    `MessageScroller` (transcript scroller on the `@shadcn/react` primitive,
    new dependency) and `Kbd` / `KbdGroup` (key hints).
  - **Feature: `RichTextEditor`**, a markdown editor on Tiptap (new
    dependencies: the official `@tiptap/*` packages). Linked images keep
    their link through a round trip, also when the link holds text too, and
    link destinations with spaces or parentheses are written so they parse
    back (Tiptap's own `Link` writes them raw). Invalid state and
    `aria-describedby`.
  - **Feature: `Input`.** `variant="title"` for an editable dialog heading,
    a `shortcutHint` slot, and a visible invalid state for the borderless
    `inline` / `title` variants (red placeholder; also `Textarea` inline).
  - **Feature: `TooltipContent` `container`**, so tooltips show inside a
    fullscreen element.
  - **Fix: `Badge`** never wraps its label.
- **0.45.0** — **One `AppShellLayout` for every app view; theme and Style
  move into the settings dialog. BREAKING** (four exports removed, see the
  KI-846 entry below). The 0.45.0 entries:

  - **Feature (KI-850): `AppearanceSettings`.** The appearance rows of a
    settings section (colour scheme, contrast, accent, Style), wired to
    `ThemeProvider` / `AppearanceProvider`, labels overridable with German
    defaults. `SidebarUserMenu → OpensSettings` shows the flow:
    "Einstellungen" opens `SettingsDialog` with the section mounted. New
    MDX pages for `SettingsDialog` and `SidebarUserMenu`. `Theming.mdx`
    covers all four appearance settings, and the Storybook toolbar now
    switches contrast, accent and Style next to the theme. Additive.
    Known gap: focus does not return to the opener when the dialog closes
    (since 0.43.0, tracked separately).
  - **Stories (KI-847): one shell fixture per app context.** The three
    hand-built shells in the stories are replaced by one fixture,
    `src/test/fixtures/app-shell.tsx`, which is not shipped. It mirrors
    JLURAG's two real shell configurations, overview and KB workspace.
    `Templates/AppShellLayout` shows one story per context (`Overview`,
    `ChatWorkspace`, `TablePage`, `FormPage`, `Mobile`), each filling
    `search`, the standard fill of the bar's centre. The mechanism stories
    run on the same fixture. `Layout/AppShell` is reduced to one
    `Reference` story, and `SectionedGridLayout/InAppShell` is removed. No
    component change.
  - **Breaking (KI-846)** and **Fix (KI-852)**: see the next two entries.
  - **Docs (KI-845).** Each shell rule has one home (§4), and version
    history is out of the live MDX pages. `LegalPageDark` and
    `DefaultWidthDark` are removed, because the theme toolbar shows dark
    mode. A `storySort` puts Einführung first. The docs-language rule is in
    §6: English for new and rewritten pages.
  - **For consumers raising their pin.** JLURAG's `SidebarNav` (a bare
    `SidebarPanel`) moves its expanded nav rows up 12px, onto the rail's
    line. JLURAG's `ThemeContext.test.tsx` imports `ThemeToggle` and has to
    move onto `AppearanceSettings`.

- **0.45.0** (KI-852) — **Fix: a head-less
  `SidebarPanel` no longer shifts its rows 12px on collapse.** A panel with no
  `title`, `head` or `nav` (JLURAG's `SidebarNav`: the nav rows in a bare
  `SidebarPanel`) still rendered its head box, empty, with the head's
  `pt-4 pb-3`: 28px. Expanded, its first row sat 92px below the column's top;
  in the rail, which starts its strip at `py-stack-md` (16px), at 80px.
  Measured in Chromium. The panel now renders no head in that case, and the
  list carries the 16px top inset (`pt-4`) instead, so the row sits at 80px
  in both states. Dropping the head alone would have put it at 64px: of the
  head's 28px, the `pb-3` was the 12px jump and the `pt-4` was the inset the
  rail mirrors.

  *What moves.* Only a panel without `title`, `head` and `nav`: its content
  starts 12px higher (28px → 16px below the panel's top). A panel with any of
  the three renders the same DOM and classes as before. `head` counts as
  passed unless React renders it as nothing (`null`, `undefined`, a boolean,
  `""`). Additive, no API change. `Templates/AppShellLayout →
  CollapsedRailKeepsVerticalPositions` measures the `SidebarPanel` frame
  again, where KI-847 had to fall back to bare rows.

- **0.45.0** (KI-846) — **BREAKING:
  `ThemeToggle`, `UiShapeToggle`, the legacy `Sidebar` and `WorkspaceLayout`
  are removed.** Closes KI-801 (the collapsed `ThemeToggle`), which is moot
  with the component gone. Owner go-ahead recorded 2026-09-28.

  *What broke, exactly.* Eleven exports are gone from `src/index.ts`, and
  their source, stories, tests and MDX are deleted, not just unexported:
  `ThemeToggle` / `ThemeToggleProps`, `UiShapeToggle` / `UiShapeToggleProps`,
  `Sidebar` / `SidebarProps`, and `WorkspaceLayout` / `WorkspaceLayoutProps`
  with its three types `WorkspacePane`, `WorkspacePaneId` and
  `WorkspaceMobileTab`. An import of any of them is now a type error at build
  time, not a silent change. `design-system/layout-only-classname` no longer
  lists `ThemeToggle` in `DS_CONTROLS`. Nothing else changed: no prop of any
  remaining component moved.

  *What stays, on purpose.* Everything the remaining frames depend on:
  `SidebarUserMenu`, `SidebarCard` (+ `SidebarCardList`,
  `SidebarSelectionBar`), `SidebarRail` / `SidebarRailItem`,
  `SidebarScrollArea`, `SidebarPanel`, `SidebarAction`, `useSidebarCollapsed`
  (`SidePanel` is now its only provider), `UiShapeProvider` / `useUiShape`,
  `PaneId` / `MobilePaneTab`, `ChatLayout` and
  both width tokens. `--width-sidebar-collapsed` now has no consumer in this
  library; it is published contract, so removing it is a separate owner
  decision (TODO in `tokens.css`).

  *Migration.*

  - **Theme and Style switches → the settings dialog.** Colour scheme,
    contrast, accent and Style are switched in the `AppearanceSettings`
    section inside a `SettingsDialog`, opened from the user menu. Put a
    control that opens the dialog into `headerActions`, or reach the dialog
    from `SidebarUserMenu`. For a switch of your own, call
    `useTheme().setTheme()` / `useUiShape().setShape()` directly.

    ```tsx
    // before
    <AppShellLayout headerActions={<><ThemeToggle /><UiShapeToggle /></>} … />

    // after: the rows live in the settings window
    <SettingsDialog open={open} onOpenChange={setOpen}
      sections={[{ value: "appearance", label: "Darstellung",
                   content: <AppearanceSettings /> }, …]} />
    ```

    `AppearanceSettings` needs a `ThemeProvider` above it (as `ThemeToggle`
    did) and an `AppearanceProvider` for the contrast, accent and Style rows.
    See `settings-dialog.mdx` for the full `SettingsDialog` props.
  - **`WorkspaceLayout` → `AppShellLayout` + `rightPanel`.** Since 0.37.0 it
    was an `AppShell` without a bar, so the mapping is mechanical:

    | `WorkspaceLayout` | `AppShellLayout` |
    |---|---|
    | `left.content` / `left.label` | `nav` / `navLabel` (plus the required `logo`) |
    | `left.isOpen` / `left.onOpenChange` | `leftOpen` / `onLeftOpenChange` |
    | `left.width` + `minWidth` / `maxWidth` / `onWidthChange` / `resizeLabel` | `leftWidth` + `leftResize: { minWidth, maxWidth, onWidthChange, label }` |
    | `left.expandLabel` / `left.collapseLabel` | `expandLabel` / `collapseLabel` |
    | `right` (a `WorkspacePane`) | `rightPanel` (an `AppShellPanel`; the resize fields go into its `resize` object, `resizeLabel` becomes `resize.label`) |
    | `showRight` | `showRight`, unchanged |
    | the four mobile-tab props | the same four props, same names |
    | `WorkspacePaneId` / `WorkspaceMobileTab` | `PaneId` / `MobilePaneTab` (they were aliases) |

    Two real differences: `AppShellLayout` renders the chrome bar
    (`pageLabel`, `search`, `headerActions`), which `WorkspaceLayout` did not;
    and `mainLabel` has no counterpart: the shell's `<main>` stays unnamed,
    and the content template inside it names its own `<section>`. `left.collapsedPreview` has no
    counterpart either: the shell moves `nav` into the rail itself. Do not
    nest the result inside another `AppShellLayout`. A workspace with **no
    left pane** has no `AppShellLayout` equivalent, because `nav` and `logo`
    are required there: such a screen uses `AppShell` directly, with `right`
    and no `left`.
  - **`Sidebar` → `SidePanel`, through `AppShellLayout`.** The shell's nav
    column has been a `SidePanel` since 0.30.0: pass the nav as `nav`, the
    user menu as `sidebarFooter`, and the collapse state as `leftOpen`
    (**inverted**: `collapsed={true}` is `leftOpen={false}`). Collapsed is the
    60px rail, not the 80px icon column; `NavItem` rows with a `label` shrink
    to their icons there, as they did in `Sidebar`. There is no standalone nav
    column outside the shell any more.

  *Known consumers, audited 2026-09-30 (read-only, at that moment).*
  **JustRAG** (`web/src`, branch `ds/adoption`, pinned
  `github:KI4JLU/JLU-Design-System#v0.44.1` *(later note: the repo is now
  `KI4JLU/Design-System`)*): no production import, but one
  **test** imports `ThemeToggle`: `web/src/contexts/ThemeContext.test.tsx:37`,
  which renders the real toggle to drive the app's provider. It breaks when
  JustRAG raises its pin past this release and has to move onto
  `AppearanceSettings`' colour-scheme row (or a probe calling `setTheme`).
  JustRAG's `main` has no design-system dependency. No other consumer is known.

  *Tests moved, not dropped.* `NavItem`'s collapse cases run against a
  `SidePanel` host (`nav-item.test.tsx`, plus the tooltip case from the
  deleted `sidebar.test.tsx`). The compiled-CSS check (`[&>*:not(svg)]:hidden`
  really is `display: none`, and the icon row fits the rail) moved from
  `Sidebar` → `Collapsed` to `NavItem` → `CollapsedInRail`. The
  `SidebarUserMenu` cases (same accessible name in both states, reachable
  while collapsed) moved to the new `sidebar-user-menu.test.tsx`, and the
  `UiShapeProvider` persistence case now drives `useUiShape()` directly.
  `WorkspaceLayout`'s arrangement rules were already asserted on `AppShell`
  (`app-shell.test.tsx`), which it rendered.

  *Version.* Breaking, but 0.x, so it is a minor (as in 0.26.0 and 0.30.0):
  0.45.0.

- **0.44.1** — **Fix: on a short `AppShellLayout` bar the search gives way
  before the label** (KI-842). Until 0.44.0 the centre `search` region kept
  its full 28rem and the two side regions absorbed the whole shortfall;
  measured in JustRAG (KI-838, both columns open at 320px, a 560px bar) the
  `pageLabel` region was 16px, a back button plus topic title got 0px of
  title, and the back button and the gear reached 4px into the field. Now the
  search is a 28rem flex basis that shrinks to an 8rem floor while each side
  keeps an 11rem floor; only then do both sides narrow, equally. The search
  stays on the bar's exact centre throughout (down to a 208px bar), the bar
  stays 64px, and in the 560px case the title keeps 132px. Stories
  `NarrowBarKeepsTheLabel`, `WideBarKeepsTheSearchAtItsMaximum` and
  `BarGivesWayInOrder` measure it in Chromium. Known limit: `headerActions`
  wider than 11rem are not reserved for on a short bar. No API change.
- **0.44.0** — **`Combobox`**: a text field with a filterable, grouped listbox
  anchored under it (WAI-ARIA combobox, list autocomplete), built on cmdk +
  Radix Popover; client or server filtering, focus never leaves the field.
  **`FilterChips` per-chip colour**: `FilterChipsOption.color` tints a chip,
  and `categoryColor(key)` maps a category to the new
  `--color-category-1..9` palette. Additive; no breaking change.
- **0.43.0** — **Side-panel scrollbars no longer narrow the cards.**
  `useScrollbarGutter(ref, gutter)` measures a scroller's scrollbar and takes
  its width out of the right padding, so the bar sits in the gutter instead of
  in the content; `SidebarScrollArea` is the `min-h-0 flex-1 overflow-y-auto`
  list area built on it, which also fades its content at scrollable edges
  (`useScrollFade`, a CSS mask — no overlay, no colour to match).
  **`SidebarPanel`**: one frame for the left and the right column (fixed head
  + scrolling list); `AppShellLayout`'s nav drops its padding around it.
  **Style everywhere:** `NavItem` rows, `Input` and `SelectTrigger` follow the
  app-wide Style too (`--ui-radius-control`; Textarea keeps the field radius);
  `SettingsDialog`'s section column is a `SidebarPanel`; `SidebarUserMenu`'s
  trigger and every `DropdownMenu` (popup + rows) follow it as well.
  **`ChatStage`**: the full-page chat column (centred while empty, docked
  composer, pinned footer). **`PromptSuggestions`**: starter prompts beneath an
  empty chat's composer.
  `SidebarPanel` takes an optional `nav` slot: fixed `NavItem` rows between
  the head and the scrolling list, so one column can hold both.
  **Contrast and accent**: `AppearanceProvider` (the widened `UiShapeProvider`)
  also holds contrast (`system`/`normal`/`more`; `more` forces focus rings and
  stronger rules — the accessible default where the OS asks for it) and the
  accent colour (six families, light + dark); `AccentSwatch` for pickers.
  **Fix:** `HoverCardContent` is portaled (like `DropdownMenuContent`), so a
  hover preview is no longer clipped by its trigger's scroll container.
  **`SettingsDialog`** + **`SettingsRow`**: the settings
  window (section nav with search, rows of label + control). **Fonts:**
  JetBrains Mono is gone — `--font-label-sm` (buttons, labels, tabs, chips,
  segmented controls) is Inter now, and the new `--font-mono` (system
  monospace stack) is used for code-box content only (`CodeBlock`'s `<pre>`),
  never for buttons — the copy button included. Consumers can drop
  the JetBrains Mono webfont.
- **0.42.0** — **`PromptInput`: the chat composer, vendored from Vercel AI
  Elements (`registry.ai-sdk.dev/prompt-input`) and re-pointed to JLU tokens.**
  Compound API (`PromptInput`, `PromptInputTextarea`, `PromptInputButton`,
  `PromptInputSubmit`, `PromptInputActionMenu*`, `PromptInputAttachments` /
  `PromptInputAttachment`, …) speaking the AI SDK vocabulary (`ChatStatus`,
  `FileUIPart`) so it plugs into `useChat` unchanged; brings `InputGroup`,
  `Command` (cmdk) and `HoverCard` as building blocks. **`shape`** is the one
  decision for the frame and every control inside: `rounded` (default) or
  `pill` — a capsule while the composer is one line, `rounded-2xl` (new
  `--radius-2xl`, 1.5rem: half a control row, so the corners keep following the
  circular controls) once the text has moved above the control bar or files
  are attached; controls read it through `promptInputControlShape`. **`PromptInputAdaptiveTextarea`**:
  one line between the controls, full width above a control bar as soon as the
  text wraps — measured, not guessed, and transition-free (a `transition-all`
  padding slide made the probe flip mode per keystroke). Attachment hover card
  is **`FilePreview`** — a fixed 160×192 preview (image, first PDF page via
  pdf.js `PdfThumbnail`, or a file glyph) with a filetype `Badge`, exported on
  its own so a consumer's file list can show the same card. A PDF attachment's
  first page is pre-rendered when the chip mounts (`usePdfPreviewImage`), so
  the hover card opens with its bitmap instead of decoding on open; remove
  badge on hover. `PromptInputSubmit` gets an opt-in `voice` idle state (audio-lines
  glyph while the draft is empty) for consumers with a speech-to-text provider.
  New deps: `ai` (types only), `nanoid`, `cmdk`, `@radix-ui/react-hover-card`,
  `pdfjs-dist` (lazy, first PDF hover). **App-wide Style**: `UiShapeProvider` /
  `useUiShape` / `UiShapeToggle` switch rounded squares ↔ pills for every
  shape-aware component (`PromptInput` defaults to it), `--ui-radius-*`
  tokens carry it into consumer CSS. **Side panels**: `SidebarCard`
  (+ `SidebarCardList`, `SidebarSelectionBar`), `SidebarRail` /
  `SidebarRailItem`; `ContentPanel` + `PanelSection`; `PdfViewer`,
  `FilePreview`. All pdf.js work shares one worker (`getPdfDocument`).
- **0.41.0** — **`SidePanel`'s collapse toggle moves out 8px, not 6px:
  the chevron's *drawn* edge is now on the inset line.** 0.40.0 aligned the
  svg box, but lucide draws 3..21 of a 24-unit viewBox, so the strokes sat
  2.5px inside it and still read as a step next to the filled body control
  (developer report, 21.09.2026). `-mr-2` / `-ml-2` puts the strokes 0.5px
  inside the line — the nearest utility. The story's oracle now measures the
  drawn edge via `getBBox()` scaled to the rendered box, not the svg rect.

- **0.40.0** — **`SidePanel`'s collapse toggle is pulled out by its own
  padding (`-mr-1.5` on a left pane, `-ml-1.5` on a right one), so the
  chevron's outer edge sits on the row's 16px inset line.** 0.39.0 aligned
  the toggle's *box* centre with a filled 32px body control; on screen that
  still read as off, because a ghost button shows no box — the eye compares
  the glyph's edge (22px in) with the filled circle's edge (16px in).
  Developer report from JustRAG's KB screen, 21.09.2026. Hit area stays 32px,
  the rail's expand toggle is untouched (it is centred in the 60px rail). The
  story `SidePanel` → `ToggleAlignsWithBodyControl` now asserts the glyph's
  outer edge against the body control's outer edge, both read from rendered
  rects. No API change.

- **0.39.0** — **`SidePanel`'s header row is inset 16px and its toggle is
  32px, so the toggle is centred on the pane body's first control.** A
  developer report from JustRAG's KB screen (21.09.2026): the screen puts a
  32px icon button at the trailing edge of the pane body's first row, and the
  pane body is padded `p-4` (that is what `AppShellLayout` gives its nav), so
  that button's centre sits **32px** from the pane edge. The chrome row above
  it did not line up: it was inset `px-gutter` (24px) and its toggle was
  `size="icon"` = `p-2` + a 20px icon = 36px wide, putting the toggle's centre
  at 24 + 18 = **42px** — 10px off, on the one vertical line a user reads as a
  column of controls.

  Two utilities, no API change. The `h-16` row is now `px-4` (16px), the same
  inset `Sidebar`'s header row has always used, so the two column headers agree
  as well. Both toggles — the collapse toggle in the row **and** the expand
  toggle in the 60px rail, which are one control in two placements — carry
  `p-1.5` through `className`; `cn` is tailwind-merge, so it overrides the
  `icon` variant's `p-2` without a new variant, and the button is 6 + 20 + 6 =
  32px. Centre: 16 + 16 = 32px. Nothing else moves — the row is still `h-16`,
  the rail is still `SIDE_PANEL_RAIL_WIDTH` (60px), the toggle is still on the
  content-facing edge, and `AppShellLayout`'s bar **keeps `px-gutter`**.

  That last point is the one decision worth recording: the bar's 24px used to
  be justified as "the inset of a `SidePanel`'s `h-16` header row" (0.37.0).
  That justification is gone — the bar is inset for its own content, the pane
  header for the pane's body, and the two numbers are now independent by
  decision. The Chromium story that asserted the bar against the column was
  therefore re-pointed and renamed: `AppShellLayout` →
  `BarInsetIsTheColumnGutter` measures the bar's rendered inset against
  `--spacing-gutter` read back from the CSSOM, and additionally pins that the
  column header's inset is deliberately *not* that value.

  Measured in Chromium by the new story `SidePanel` →
  `ToggleAlignsWithBodyControl`: a left pane whose body is
  `<div className="p-4">` with a 32px control at the trailing edge of its first
  row. Its oracle is **that control's own rect** — the two centres are compared
  with each other, so the assertion follows the body if the body's padding
  changes; only the toggle's 32px width and the row's 16px padding are pinned
  as numbers, because two jointly shifted measures would otherwise look green.
- **0.38.0** — **`ResizeHandle` gives up its layout width; the grab zone moves
  onto the pane border.** A developer report from JustRAG's KB screen
  (2026-09-21), with the DOM pasted: „there is a whole div between header and
  sidebar". It was the handle. Until 0.37.0 it was a **6px transparent flex
  item** in the row between a `SidePanel` and the main column, so it pushed the
  two apart and the shell root's `bg-surface` showed through the gap — between
  two `bg-surface-container-lowest` neighbours that reads as a tinted stripe,
  and at the height of the 64px chrome bar it is unmissable. No single track
  colour fixes that: the handle borders a different surface above and below the
  bar, and the developer wants no visible separation beyond the column's own
  1px border while still having a target that is easy to grab.

  The fix is the standard splitter shape — **zero width in layout, a wider hit
  area overlaid** — and it lives entirely in `resize-handle-variants.ts`. The
  host is `relative z-10 w-0 shrink-0 self-stretch`: a 0px flex item separates
  nothing, so the pane border and the main column touch exactly as they would
  with no handle in the row. The grab target is an `::after` overlay,
  `absolute inset-y-0 -left-1 w-2` — 8px straddling the border line, 4px into
  each neighbour — lifted above both with `z-10`. Everything that used to sit
  on the host moved onto the pseudo-element: `after:bg-transparent` at rest,
  `hover:after:bg-outline-variant`, `after:bg-primary` while dragging, the
  inset `focus-visible:after:ring-*` (a ring needs a box, and the host's is 0px
  wide) and `after:cursor-col-resize`. The hit area therefore *grew*, 6px → 8px,
  while the visible gap went to zero.

  **Nothing else changed.** `resize-handle.tsx` — behaviour, the pointer-drag
  loop, ARIA, the `separator` role — is untouched, as are `SidePanel`,
  `AppShell` and `WorkspaceLayout`; they are consumers of the recipe and all
  get the fix. No prop is added, removed or retyped, and the jsdom suite is
  unchanged (no test asserted the old `w-1.5`; none asserts the new classes
  either — classes are not the oracle here, layout is).

  Verified where it is decidable: the new Chromium story `AppShellLayout` →
  `HandleHasNoLayoutWidth` measures the browser's own layout and hit-testing —
  the handle's box is 0px; the left column's right edge **is** `<main>`'s left
  edge (the expected number is the neighbour's, never a literal);
  `elementFromPoint` 3px into *either* pane at mid-height returns the handle
  and 5px into either does not, which pins the 8px zone as centred and real;
  and a pointer drag begun at a point *found that way* still moves
  `aria-valuenow` and the column's measured width by the same 40px. Confirmed
  load-bearing by reverting the recipe to `w-1.5` — the story then fails with
  „expected 6 to be +0". The **hover** tint is deliberately not asserted:
  CSS `:hover` follows the browser's real pointer and is not triggered by
  JavaScript-dispatched pointer events; the drag fill is asserted instead
  (`getComputedStyle(handle, '::after')`, polled because `after:transition-colors`
  fades).
- **0.37.0** — **The chrome bar takes the column gutter, and `WorkspaceLayout`
  becomes a thin case of `AppShell`.** Two developer reports from JustRAG's KB
  screen, one release. Additive in API terms; one visual change to every
  `AppShellLayout` call site (the bar's inset), and one structural change
  inside `WorkspaceLayout` (its own DOM is now `AppShell`'s).

  **1. The bar's inset: 40px → 24px.** Until 0.36.0 `AppShellLayout` wrapped
  both bars (`wideBar`, `narrowBar`) in `Container` — the **page** measure:
  `mx-auto w-full px-gutter md:px-margin-page` plus a
  `max-w-(--max-width-container-max)` cap. But the bar is chrome *between two
  `SidePanel`s*, whose `h-16` header row was inset by `px-gutter` (24px) at the
  time (it is `px-4` since 0.39.0 — see below). From `md` up the two therefore
  disagreed: measured in Chromium at
  1280px on JustRAG's `KbWorkspaceLayout` (2026-09-21), the bar's `pageLabel`
  started 40px from the left column's edge while the column's own logo started
  24px — the „unnecessary gap between the header and the sidebars" the
  developer saw. Both bars are now
  `<div className="flex w-full items-center gap-4 px-gutter">`: the column
  gutter, no `md:` step, no cap, no `mx-auto`. The three-region flex is
  untouched, so `search` is still centred on the row, and the row is still
  64px tall in every combination. Measured in Chromium by the new story
  `AppShellLayout` → `BarInsetMatchesColumns` (renamed to
  `BarInsetIsTheColumnGutter` in 0.39.0), whose oracle is the **column's**
  inset in the same layout, not a literal 24. Note that the 0.30.0-era numbers
  quoted in `app-shell-layout.stories.tsx` (label at 296 = 256 + 40) are
  *that* release's measurement and are marked as such.

  **2. `WorkspaceLayout` renders `AppShell`.** KI-809 left the question open
  („needs its own card"); 0.36.0 removed the last real difference by giving
  `AppShell` the resize contract. `WorkspaceLayout`'s body is now a mapping —
  `WorkspacePane` → `AppShellPanel` (`content`, `label`, `isOpen`,
  `onOpenChange`, `width`, `expandLabel`, `collapseLabel`, `collapsedPreview`
  verbatim; `minWidth`/`maxWidth`/`onWidthChange`/`resizeLabel` into one
  `resize` object) with no `topBar` — and it composes no `SidePanel`,
  `ResizeHandle`, `BottomTabBar` or `useIsDesktop` of its own. The duplicated
  `ResizeHandle` composition and the two `useId` calls are deleted; the file
  went from 326 to 252 lines.

  Two additive props on `AppShellProps` made the mapping lossless, and both are
  forwarded by `AppShellLayout` too:
  - **`mainLabel?: string`** — `aria-label` on the shell's `<main>`, in both
    arrangements. Omitted, `<main>` stays unnamed; no default is invented.
  - **`showRight?: boolean`** (default `true`) — `false` keeps the right column
    out of the **desktop** arrangement without touching its `isOpen`, and is
    **ignored below `lg`**. „Hidden is not collapsed", `WorkspaceLayout`'s rule
    since 0.23.1, moved to the frame that now owns the arrangement. JustRAG's
    KB screen hides its sources column today by *omitting* `rightPanel`, which
    destroys the collapse state; `showRight={…}` is what it should say instead.

  **The acceptance oracle was `workspace-layout.test.tsx` — all 27 tests pass
  unchanged**, not one assertion edited, including the SSR test that pins
  `<main aria-label="Arbeitsbereich"` in the server-rendered string.
  `WorkspaceLayout` keeps its own root sizing (`h-full min-h-0 w-full flex-1`,
  merged over `AppShell`'s `h-dvh` by `cn`), so it still fills its parent and
  the app still gives it the viewport. Two DOM details moved and are named
  here rather than in a test: the pane body is now wrapped in `AppShell`'s
  scrolling `<div className="min-h-0 flex-1 overflow-y-auto">`, and the root
  gains `bg-surface text-on-surface` (the shell's page surface). Neither is
  asserted anywhere, and neither changes a landmark, a name or a control.

  **Not in scope:** no change to `Container`, `SidePanel` or `ResizeHandle`; the
  column *body*'s 16px inset (`p-4`) is still not aligned to the header row's
  24px — pre-existing, and the same in the HomeView the developer named as the
  reference; the `WorkspaceLayout` export is **not** deprecated (that is a
  separate decision).

- **0.36.0** — **Both shell columns are drag-resizable, the left one's width is
  finally reachable from `AppShellLayout`, and a width can be persisted with
  `usePersistedWidth`.** Additive: every call site written before this release
  renders the same DOM.

  `AppShellPanel` gains an optional `resize` object (`AppShellPanelResize`:
  `minWidth`, `maxWidth`, `onWidthChange`, `label`) — one object rather than
  four loose optionals, so a handle without bounds cannot be expressed.
  `AppShellLayout` gains `leftWidth?: number` and `leftResize?:
  AppShellPanel["resize"]`; the right column already arrives whole as
  `rightPanel`, so it needed nothing. New export: `AppShellPanelResize`.

  ```tsx
  // The app owns the numbers; `usePersistedWidth` (new, below) is the opt-in
  // way to make them survive a reload. Plain `useState` works just as well.
  const [leftWidth, setLeftWidth] = usePersistedWidth("myapp.kb.leftWidth", {
    defaultWidth: 300, minWidth: 200, maxWidth: 560,
  });
  const [rightWidth, setRightWidth] = usePersistedWidth("myapp.kb.rightWidth", {
    defaultWidth: 280, minWidth: 200, maxWidth: 520,
  });

  <AppShellLayout
    logo={logo} nav={nav} leftOpen={leftOpen} onLeftOpenChange={setLeftOpen}
    leftWidth={leftWidth}
    leftResize={{ minWidth: 200, maxWidth: 560, onWidthChange: setLeftWidth,
                  label: t("resizeNavigation") }}
    rightPanel={{
      ...sources,
      width: rightWidth,
      resize: { minWidth: 200, maxWidth: 520, onWidthChange: setRightWidth,
                label: t("resizeSources") },
    }}
    mobileTabs={TABS} activeMobileTab={tab} onMobileTabChange={setTab}
    mobileTabBarLabel={t("switchArea")}
  >
    {page}
  </AppShellLayout>
  ```

  **Why now.** The two frames in this library disagreed: `WorkspaceLayout`
  composed `SidePanel` + `ResizeHandle` per pane, `AppShell` composed the same
  `SidePanel` and rendered no handle at all. JustRAG moved its knowledge-base
  screen onto `AppShellLayout`, lost both handles, and then had to shrink its
  right column to the left one's fixed 256px because widening the left was
  impossible from outside (KI-94, and the TODO in its `KbWorkspaceLayout.tsx`).

  **The same widget, not a second mechanism.** `AppShell` renders
  `ResizeHandle` the way `WorkspaceLayout` always has: `side` = the column's
  side (so the arrow keys mirror — a left column grows on `→`, a right one on
  `←`), `value` = the column's width, and `controls` = the column root's id,
  minted with `useId` in `AppShell` and passed to `SidePanel` as `id`, per the
  „`aria-controls` points at the pane root" decision in `resize-handle.mdx`.
  The handle exists only while the column is **expanded** (the collapsed rail
  is a fixed 60px, so a separator there would report a value nothing responds
  to) and only from **`lg`** up (below it the shell shows one area at a time —
  nothing to resize against). `ResizeHandle`, `SidePanel` and `WorkspaceLayout`
  are **unchanged**.

  **Persistence ships with it, opt-in: `usePersistedWidth`** (new, exported
  from `src/lib/persisted-width.ts`). The design system is the single source of
  truth for it, rather than every consumer writing the same twenty lines:

  ```tsx
  const [leftWidth, setLeftWidth] = usePersistedWidth("myapp.kb.leftWidth", {
    defaultWidth: 300, minWidth: 200, maxWidth: 560,
  });
  ```

  The **components stay controlled** — no width lives inside `AppShellPanel`,
  the hook is what a consumer plugs into `width` + `resize.onWidthChange`, and
  an app persisting the number elsewhere just does not call it. The consumer
  passes the **full key** (no library namespace: one shared prefix would
  collide across the apps on a device). Read once per mount, write-through on
  set, clamped on read but not on write, every storage access wrapped
  (Safari private mode and blocked-cookie policies throw on the *read* of
  `window.localStorage` itself), garbage and empty entries fall back to
  `defaultWidth`, SSR-safe. `storage` is injectable — the suite's oracle is an
  in-memory `Storage` it inspects directly, and the story passes one so a test
  run leaves nothing behind. A boolean sibling for the open state is **not** in
  this release; it is the obvious next card.

  Verified in Chromium by the new story `AppShellLayout` →
  `WithResizableColumns`: focus the left separator, `→` three times, and the
  **measured** `<aside>` box grew by 30px from its measured start and equals
  the separator's `aria-valuenow` (measured 300 → 330); mirrored for the right
  column with `←`. The oracle is the browser's layout against the story's own
  state, never a literal read out of the component.

- **0.35.0** — `SidePanel`'s collapsed rail is the expanded column's vertical
  mirror. It renders the same three boxes the expanded pane does — the `h-16`
  chrome row (in the rail it holds the expand button alone), the scrolling
  `collapsedPreview` slot with the `py-stack-md` that a column body brings with
  it (`p-4` on `AppShellLayout`'s nav), and the pinned `footer` with no padding
  of the rail's own, because the consumer's node carries it just as it does in
  the expanded footer wrapper. Before this the expand button and the preview
  shared one padded scroll box and the rail added its own `pb-stack-md` under
  the footer, so collapsing a column moved everything in it: measured in
  Chromium by running the new story against the old rail, the first nav row sat
  12px too high (68 instead of 80), the toggle 2px off the header row's centre
  (34 instead of 32) and the footer 16px too high (32 instead of 16 from the
  column's bottom edge). Visual only — no API change, no new prop, no export
  change. The regression story is `AppShellLayout` →
  `CollapsedRailKeepsVerticalPositions`; its oracle is the expanded state
  measured in the same browser frame (toggle centre, first nav row top, footer
  bottom, each relative to the column's own box), not a literal px written into
  the test.

- **0.34.0** — `FilterChips` is tighter: `h-8` / `px-3`, from `h-9` / `px-4`.
  A filter strip is chrome above a list, and at the button scale it read as a
  row of primary actions competing with the content it filters. Visual only —
  no API change.

- **0.33.0** — `SegmentedControl` options take an optional `icon`. With one, the
  segment is icon-only and square, and `label` is rendered `sr-only` rather than
  dropped — the accessible name is computed from the contents, so removing the
  text is how icon buttons end up announced as „button, button". Added for
  JustRAG's card/list view toggle. Additive; text segments are unchanged.

- **0.32.0** — Added `Grid`'s `cols="auto"`. The numbered variants are a
  breakpoint ladder, which is right for a designed column count and wrong for a
  card wall: `cols={3}` reaches three columns only at `xl`, so every width from
  768 to 1279px rendered two with room for three. JustRAG hit exactly that when
  its topic pages moved from a hand-written
  `repeat(auto-fill, minmax(280px, 1fr))` onto this component and lost a column.
  `auto` restores that behaviour as a variant, so no call site writes its own
  track list to get it. Additive — the numbered variants are unchanged.

- **0.32.0** — Added `FilterChips`: the single-select pill strip that sits above
  a list, with an optional trailing „+“ action chip. Built for JustRAG's topic
  filter bar („Alle · Favoriten · <Kategorie> · +“ across its four shell views),
  and shipped ahead of the backend that will feed it so the UI can be reviewed
  while the per-user favourites and categories are still being built.

  Neither existing component fitted. `FilterMenu` hides its options behind a
  dropdown — the opposite of a strip whose whole point is that the categories
  are visible — and `SegmentedControl` is one joined border, which reads as a
  single control with segments and suits a FIXED axis (Tag/Woche/Monat) rather
  than a list the user extends at runtime.

  It follows `SegmentedControl`'s ARIA rather than inventing its own: `role="group"`
  with `aria-pressed` per chip. Not `tablist`, because tabs switch panels and owe
  the reader roving focus while these chips filter one list in place; not
  `radiogroup`, because APG's roving focus there would make Tab skip the whole
  strip. One convention in the library, not two.

- **0.30.0** — **BREAKING: `AppShell` is two `SidePanel` columns, a
  three-region chrome bar and a `BottomTabBar` below `lg`.** KI-809 (and
  KI-808, below, which ships in the same version).

  The shell mounted a **fixed** sidebar column plus a Radix drawer for narrow
  screens, while `SidePanel` — the collapsible, left/right-aware column frame
  with the toggle the design asks for — was already in the package and already
  composed by `WorkspaceLayout`. The shell never adopted either. It does now:

  ```
  | left SidePanel            | main column                            | right SidePanel          |
  | header: logo + toggle     | bar h-16: pageLabel | search | actions | header: toggle + title   |
  | content (nav) … footer    | <main> scrolls on its own              | content … footer         |
  ```

  **What is new.**

  0. **`SidePanel` gains `footer`, and publishes its collapsed state.** Moving
     the shell's nav column onto `SidePanel` silently broke two things that had
     only ever worked because the column was a `Sidebar`. `SidebarCollapsedContext`
     had exactly one provider — `Sidebar` — so inside the 60px rail `NavItem`
     and `SidebarUserMenu` read the context default (`false`) and rendered their
     full-width form; and the shell pinned `footer` inside `SidePanel`'s
     `children`, i.e. inside the region a collapse hides, so the user menu (the
     only route to sign-out) was in the DOM but unreachable whenever the column
     was collapsed. `SidePanel` now owns both: a `footer` slot that moves into
     the rail rather than being hidden with the body, and a
     `SidebarCollapsedContext.Provider` around the whole pane. Together they are
     what makes a collapsed rail show the user avatar and nothing else.

     The footer *moves* between the rail and the body rather than being rendered
     in both — the body is hidden, never unmounted, so rendering it twice would
     duplicate any `id` a consumer put in it, the drawer failure mode this same
     release removed. The cost is that the footer loses component state across a
     collapse, like `header`; `children` stay mounted and keep theirs.

     The whole suite was green while both defects were live, so this ships with
     the six tests that fail without it (`side-panel.test.tsx`,
     `app-shell.test.tsx`) rather than on the strength of the fix alone.

  1. **Two columns, both `SidePanel`.** `AppShellProps.left` / `.right` take an
     `AppShellPanel` — `content`, optional `header` (the `h-16` row, inline
     with the toggle) and `footer` (pinned at the bottom), `label`, `isOpen`,
     `onOpenChange`, optional `width` (default **256** = `--width-sidebar`, so
     the expanded column does not move), `expandLabel`, `collapseLabel`,
     optional `collapsedPreview`. Controlled, no `defaultOpen`, exactly like
     `WorkspacePane`. Omitting a side renders no column and no rail.
  2. **Collapsed is the rail.** 60px (`SIDE_PANEL_RAIL_WIDTH`), not the 80px
     icon column `Sidebar` had — a consumer who wants icons there passes
     `collapsedPreview`. Developer decision, 2026-09-17: there is no
     icon-only-nav mode.
  3. **A three-region bar.** `AppShellLayout` gains `search?: ReactNode`
     between `pageLabel` and `headerActions`, clamped to `max-w-md` and centred
     on **the bar**, not on the space the label leaves. The two side regions
     are equal-width flex children; that is the mechanism. Measured in Chromium
     (1280px window, `WithCenteredSearch`): bar 256–1200 → centre 728, field
     504–952 → centre 728, while the label (125.4px) and the toggle (102px)
     beside it differ in width by 23px. The 0.29.0 recipe (`mx-auto` inside
     `headerActions`) could not do this: it centred in the space after the
     label. The bar stays `h-16` / 64px in every state.
  4. **Below `lg`: one area at a time plus a `BottomTabBar`** — the arrangement
     `WorkspaceLayout` already had, now shared. The consumer declares
     `mobileTabs` (each tab names the area it shows), `activeMobileTab`,
     `onMobileTabChange` and `mobileTabBarLabel`. The top bar stays (with the
     logo, and with `headerActions` so the app's chrome controls survive the
     breakpoint); the burger button is gone.
  5. **`useIsDesktop` and the pane/tab types moved to `lib/pane-layout.ts`**
     and are used by both frames — one `matchMedia` boundary in the package,
     not two. `PaneId` and `MobilePaneTab` are exported; `WorkspacePaneId` and
     `WorkspaceMobileTab` are now aliases of them, so no call site changes.

  **What is gone, and why it is not missing.** The drawer (`Dialog`), the
  burger button, `menuLabel`, `drawerLabel`, `AppShellProps.sidebar`, and the
  producer of `SidebarSurfaceContext` (now deprecated). The focus trap, the
  Escape handler and the scroll lock went with it — they exist *because a
  modal overlays the page*, and the tab-bar arrangement overlays nothing: the
  shown area **is** the page. Removing the dialog removes the requirement
  rather than leaving it unimplemented. It also removes the second mount: the
  drawer rendered the same nav node twice, so a consumer's `id` inside it
  existed twice while it was open (KI-797, documented in JustRAG's
  `AppChrome.tsx`). Every node is mounted once now, in every state — asserted
  per state in `app-shell.test.tsx`.

  **`Sidebar` is unchanged and still exported** for a standalone nav column.
  It is simply no longer what the shell renders.

  **Migration.**

  ```tsx
  // 0.29.x
  <AppShellLayout
    logo={logo} nav={nav} sidebarFooter={userMenu}
    navLabel={t("mainNavigation")}
    menuLabel={t("openNavigation")}     // REMOVED — no burger button
    drawerLabel={t("navigation")}       // REMOVED — no drawer
    headerActions={searchField}
    collapsed={collapsed}               // REMOVED
    onCollapsedChange={setCollapsed}    // REMOVED
    collapseLabel={t("collapseNav")} expandLabel={t("expandNav")}
  >

  // 0.30.0
  <AppShellLayout
    logo={logo} nav={nav} sidebarFooter={userMenu}
    navLabel={t("mainNavigation")}
    search={searchField}                // NEW: centred on the bar
    headerActions={<ThemeToggle />}
    leftOpen={leftOpen}                 // INVERTED: leftOpen === !collapsed
    onLeftOpenChange={setLeftOpen}      // required, controlled
    collapseLabel={t("collapseNav")} expandLabel={t("expandNav")}
    mobileTabs={TABS}                   // NEW, required: [{ id, icon, label, pane }]
    activeMobileTab={tab}               // NEW, required
    onMobileTabChange={setTab}          // NEW, required
    mobileTabBarLabel={t("switchArea")} // NEW, required
    rightPanel={sources}                // NEW, optional: an AppShellPanel
  >
  ```

  - `collapsed` → `leftOpen`, **with the opposite meaning**. A mechanical
    rename would invert the UI silently: `collapsed={true}` becomes
    `leftOpen={false}`. The name follows `SidePanel.isOpen` and
    `WorkspacePane.isOpen`, so the three frames spell one state one way.
  - Both are **required** now, as is the four-prop mobile group: below `lg`
    the shell shows one area at a time, and without tabs the nav column would
    be unreachable. A persisted preference (`localStorage`, URL, context) is
    the intended source — `useSidebarCollapse` in JustRAG only needs its
    boolean inverted.
  - `menuLabel` / `drawerLabel`: delete them. Nothing replaces them; the
    narrow-screen areas are named by `mobileTabs` and `mobileTabBarLabel`.
  - Using `AppShell` directly: `sidebar={<Sidebar …>}` → `left={{ content,
    header, footer, label, isOpen, onOpenChange, expandLabel, collapseLabel }}`
    plus the four mobile props.
  - Visual: the collapsed column is 60px, not 80px, and it shows no nav icons
    unless `collapsedPreview` is passed. The expanded width is unchanged.

  **Open, deliberately not decided here.** Whether `search` should have a
  place below `lg` (today it does not: a `max-w-md` field centred on a 360px
  bar has no room to be centred in), whether a shown column should render its
  `header` below `lg`, and whether `WorkspaceLayout` should become a thin case
  of `AppShell` now that both compose the same panes. All three are marked in
  code or in `COMPONENT_GUIDELINES.md` and need a card, not a guess.

  **Also in 0.30.0 — `SidePanel.header`, and the toggle moves to the
  content-facing edge.** KI-808, the prerequisite this card composes with.

  Additive: one new optional prop `header?: React.ReactNode`, rendered in the
  existing toggle row while expanded. No prop changed type, none was removed,
  `isOpen`/`width` semantics are untouched. It was the prerequisite for the
  AppShell rewrite above, which is why both land in 0.30.0.

  **What moves.** Three things, all inside that one row:

  1. `header` is rendered inline with the toggle, in a `min-w-0 flex-1`
     wrapper. A consumer's `truncate`d title therefore clips with an ellipsis
     instead of pushing the toggle off the row. The wrapper repeats the row's
     gap, so a multi-node header (logo + wordmark) keeps its spacing — the
     same shape as `Sidebar`'s brand slot.
  2. **The toggle sits on the edge that faces the main content**, both sides:
     a left pane reads `[header … toggle]` (unchanged), a right pane
     `[toggle … header]`. The right pane's toggle used to sit against the
     window edge; that is the one visible change for an existing call site,
     `WorkspaceLayout` included. It is carried by **DOM order**, not an
     `order-*` utility, so the tab sequence and a screen reader's reading
     order agree with what is on screen.
  3. The row is now `h-16 items-center` instead of `pt-stack-sm` + button
     height — the same chrome unit as `AppShellLayout`'s page-label bar and
     `Sidebar`'s header row, so a left pane's header, the main column's bar
     and a right pane's header land on one baseline.

  **`SIDE_PANEL_RAIL_WIDTH` is untouched at 60px.** The rail's *width* and the
  header row's *height* are different measurements; only the second one became
  64. The open TODO in `side-panel-variants.ts` about one shared chrome-unit
  token across `AppShell`, `SidePanel` and `BottomTabBar` still stands and
  still needs owner sign-off.

  **`header` is unmounted while collapsed, `children` are not** — deliberately
  opposite. A pane body holds scroll position and half-typed input, so it stays
  mounted behind the `hidden` attribute; a header is chrome with nothing to
  lose, and the collapsed rail must hold only the expand button and
  `collapsedPreview`. Same rule as `Sidebar.header`. A consumer putting
  stateful UI in `header` would lose that state across a collapse; put it in
  `children`.

  **No `footer` slot.** A composing shell pins its own footer inside
  `children` — which is exactly what `AppShell` does with
  `AppShellPanel.footer` above; the slot stayed out of `SidePanel`.

  *Consumer impact.* A call site that passes no `header` sees only the row
  height change (left pane) or the row height plus the toggle's side (right
  pane). No migration, no code change required.

  The release commit (`package.json` 0.30.0) belongs in its own
  `chore(release): 0.30.0` commit, as in 0.22.0–0.29.0.

- **0.29.0** — **`AppShellLayout.pageLabel` is optional.** KI-798.

  One prop changed type: `pageLabel: React.ReactNode` → `pageLabel?:
  React.ReactNode`. Omitted (or falsy), the page-label bar renders **no
  element** for it — not an empty `<p>`. Nothing else moved; no new prop.

  **The gap.** A consumer whose content template renders the page title
  itself (`SectionedGridLayout` → `PageHeader`) had no way to suppress the
  chrome label, so the same words appeared twice, stacked: JustRAG's
  `AppChrome` passes `pageLabel={t('myKBs')}` with `title={t('myKBs')}`
  directly beneath it, and asked for the bar to hold its search field instead.

  **No `centered` prop, because the existing escape hatch already does it —
  measured, not assumed.** `headerActions` gets `flex-1`, so with the label
  gone the slot region *is* the bar; the `w-full max-w-md mx-auto` the prop
  doc has recommended since 0.26.0 then centres on the bar's own centre.
  Measured in Chromium at 1200px: field centre 728.5 vs bar centre 728.5, to
  the pixel (`WithCenteredSearchOnly` *(later note: merged into `Overview`
  in KI-847)*, asserted from layout boxes rather than
  class names, with the labelled story as the falsifying counter-case). This
  is also why rendering an **empty** `<p>` was not an option: as a flex item
  it re-introduces half the row's `gap-4` on the left, and the same
  measurement comes out 736.5 — 8px off centre.

  **The classes must sit on the flex item, and one DS component makes that
  easy to get wrong.** `<Input leadingIcon={…} className="w-full max-w-md
  mx-auto" />` puts them on the inner `<input>`, which an icon field wraps in
  a full-width `<span>`; the input is inline-block there, so `margin: auto`
  computes to `0px` and the field lands 207.5px left of centre (measured).
  Wrap such a field in the call site's own `<div className="w-full max-w-md
  mx-auto">`. The `WithSearchAndEnglishToggle` story carried exactly that
  mistake since 0.26.0 while its prose claimed a centring that never happened;
  it is corrected in this release. Whether `Input` should forward layout
  classes to its icon wrapper (a `containerClassName`, say) is **not** decided
  here — no consumer has asked, and it would be a second component's API.

  **The bar keeps `h-16` / 64px in all four combinations** — label only,
  actions only, both, neither. That height is under contract outside this
  repo: JustRAG positions toasts beneath it with `top: 76px` (= 64 + 12,
  `web/src/components/Toast.css`) and measures the same 64 in its own Chromium
  story. A bar that collapsed when empty would therefore be a **breaking
  geometry change** for a call site that changed nothing, which is why it was
  not done silently. An explicit „no bar" prop remains available as a separate,
  migrated decision.

  **The chrome rule is unchanged.** The bar is still chrome with the label
  gone: `headerActions` may not hold a heading, and the label-less combination
  is asserted in `heading-owner.test.tsx` alongside the eight it already
  covers.

  *Known consumers, audited 2026-09-16 (read-only, at that moment).* Both pass
  `pageLabel` explicitly, so required → optional reaches neither of them:
  **JustRAG** — one call site, `web/src/components/AppChrome.tsx:402`, pinned
  `github:KI4JLU/JLU-Design-System#v0.28.0`; it is the consumer that asked, and
  its KI-787 will drop the prop and put a live, debounced catalog search in the
  slot.

  *Version.* Purely additive (a required prop became optional; no removal, no
  renamed export, no changed default), so a minor. The `package.json` bump
  belongs in its own `chore(release): 0.29.0` commit, as in 0.22.0–0.28.0.

- **0.28.0** — **`AppShellLayout` forwards the collapsible column.** KI-793.

  New on `AppShellLayoutProps`: `collapsed`, `onCollapsedChange`,
  `collapseLabel`, `expandLabel` — `Pick`ed from `SidebarProps` and handed to
  the `Sidebar` the template constructs internally, exactly as `menuLabel` /
  `drawerLabel` are `Pick`ed from `AppShellProps`. Nothing else changed.

  **The gap.** 0.27.0 gave `Sidebar` a controlled collapsed state, but
  `AppShellLayout` builds its own `Sidebar` and forwarded none of it, so the
  feature was reachable only by composing `AppShell` + `Sidebar` by hand —
  i.e. by rebuilding the page skeleton in the app, which §4 tells consumers
  not to do. A consumer (JustRAG) was blocked on exactly that.

  **Forwarded, not re-slotted — and that is not a contradiction of
  `headerActions`.** A template opens a slot when it would otherwise *decide*
  which control belongs in a chrome position it owns (0.26.0). The sidebar
  toggle is not such a decision: it belongs to `Sidebar` (0.27.0) because it
  must survive collapsing and it carries `aria-expanded` + `aria-controls`
  pointing at a `<nav>` id minted inside the component (`useId`, per mount).
  A template-level slot could not be held to that contract and could not reach
  that id — it would re-open the question 0.27.0 closed, one level higher. The
  four things the slot pattern protects hold anyway: the control is
  **suppressible** (omit `onCollapsedChange` → no toggle), **localizable**
  (both labels), its **position** is the column's contract rather than a
  template opinion (80px holds one element), and *adding a second control*
  beside it is not a use case — a second toggle would be a second truth.

  **Both label props forward, and here that is the only route.** 0.26.0 closed
  the equivalent `ThemeToggle` gap by *deletion* — the consumer constructs the
  component itself and passes its own labels. That option does not exist here:
  the template owns the `Sidebar` instance. Without forwarding, the German
  defaults „Navigation einklappen" / „Navigation ausklappen" would be
  unreachable from a bilingual app, which is precisely the complaint KI-784
  recorded.

  **Additive, deliberately.** Four optional props, no removed or renamed
  export, no changed default: `collapsed` defaults to `false` inside `Sidebar`
  and no `onCollapsedChange` means no toggle, so every call site written
  against 0.26.0/0.27.0 renders identically. `collapsed` alone stays
  presentational (for an app driving the state from elsewhere), as on
  `Sidebar`.

  *Known consumers, audited 2026-09-15 (read-only, at that moment).* Neither
  needs a change, and neither is dragged onto this release by an install:
  **JustRAG** — one call site, `web/src/components/AppChrome.tsx:336`, pinned
  `github:KI4JLU/JLU-Design-System#v0.26.0` (lock at `9bd9141`, the 0.26.0
  release commit); it is the consumer that asked for the toggle and is
  blocked on it, and it already passes `navLabel`/`menuLabel`/`drawerLabel`
  through its `t()` translations, so it will pass the two new labels the same
  way.

  **The three facts from 0.27.0 are re-asserted through the template**, not
  trusted from the component suites — a prop that silently never arrives
  leaves every component test green: the drawer copy stays expanded and
  toggle-less, a `NavItem` without `label` does not collapse, and every row
  (including `SidebarUserMenu`) keeps the *same* accessible-name string in
  both states. `app-shell-layout.test.tsx`, plus a template-level story
  (`WithCollapsibleSidebar`) that measures both widths in Chromium against the
  tokens.

  *Not closed here:* `Sidebar` exposes no `id` for its toggle, so the
  „addressable" half of the 0.26.0 argument has no counterpart yet — no
  consumer has asked, and inventing one now would be API on speculation.
  Unrelated but adjacent: `AppShell` renders the sidebar node twice, so a
  consumer `id` inside the column duplicates while the drawer is open (own
  card `lgqqwyfn1imd`) — this release does not change that, since it adds no
  id-bearing node.

  *Version.* Purely additive, so a minor. The `package.json` bump belongs in
  its own `chore(release): 0.28.0` commit, as in 0.22.0–0.27.0.

- **0.27.0** — **`Sidebar` collapses to an icon column, controlled by the
  app.** KI-785.

  New: `collapsed` / `onCollapsedChange` on `Sidebar`, plus `collapseLabel` /
  `expandLabel` (German defaults, like `AppShell`'s `menuLabel`); `label` on
  `NavItem`; the exported hook `useSidebarCollapsed`; the tokens
  `--width-sidebar` (16rem — exactly what the previous `w-64` resolved to, so
  no expanded column moves) and `--width-sidebar-collapsed` (5rem).

  **Controlled, with no `defaultCollapsed`** — the same argument
  `SectionedGridSectionBase` and `SidePanel` already make: a component that
  remembered anything would be a second truth next to the app's, and sidebar
  width is exactly the sort of thing an app persists per user.

  **The toggle is the column's, not a slot's.** It is the only way back out of
  the collapsed state, so it has to survive collapsing, and it carries a
  contract an arbitrary slotted node could not be held to: `aria-expanded` plus
  `aria-controls` on the `<nav>`, and a label for each direction. Same reason
  `SidePanel` owns its expand control.

  **Not in the mobile drawer.** `AppShell` renders the *same* sidebar node
  twice, so the drawer copy cannot be told apart from props — `AppShell` now
  marks it with a context, and there the column renders expanded and without
  the toggle. A "minimise the column" control inside a modal drawer is
  meaningless, and a drawer that opened collapsed would show icon-only rows
  with no control to widen them. This is decided in JavaScript rather than with
  an `lg:` utility because it is not a question about the viewport but about
  *which of the two mounts* this is — and only `AppShell` knows that.

  **The a11y risk of the feature is the icon-only row**, so it is the thing
  under test: a collapsed row keeps its accessible name via `aria-label` from
  `label` and gets a `Tooltip` with the same text. A row given no `label` does
  not collapse — dropping its only text would be precisely the regression.

  Open, deliberately not decided here *(the first half closed in 0.28.0)*:
  `AppShellLayout` does **not** forward the new props yet (its file is the open PR #23's, and conflating them would
  make one review reason about both), and the mobile counterpart depends on the
  pending `BottomTabBar` decision card.

- **0.26.0** — **BREAKING: `AppShellLayout` no longer renders a `ThemeToggle`.
  The page-label bar has a `headerActions` slot, and `ThemeToggle` takes an
  `id`.** KI-784.

  *What broke, exactly.* Until 0.25.0 the page-label bar was
  `<p>{pageLabel}</p>` plus an unconditional `<ThemeToggle />`. From 0.26.0 the
  template renders **no** control there; `headerActions?: ReactNode` fills the
  position, and an omitted slot means an empty bar. **A consumer that does
  nothing loses its theme toggle, silently** — the slot is optional, so there
  is no type error. That is the whole breaking surface: no export was removed
  or renamed, no other prop changed, and `ThemeToggle` itself is untouched
  apart from the new optional `id`.

  *Migration — one line, and it restores 0.25.0 behaviour exactly:*

  ```tsx
  import { AppShellLayout, ThemeToggle } from "@ki4jlu/design-system";

  <AppShellLayout logo={logo} nav={nav} pageLabel={label}
                  headerActions={<ThemeToggle />}>   {/* was implicit */}
    {page}
  </AppShellLayout>
  ```

  *Known consumers, audited 2026-09-15 (read-only, at that moment).* Both use
  the template, both pin deliberately, so neither is dragged onto 0.26.0 by an
  install: **JustRAG** — one call site,
  `web/src/components/HomeView.tsx:746`, pinned
  `github:KI4JLU/JLU-Design-System#v0.25.0` (adopted at its Stage 7b); it is
  the consumer that asked for this and will use the empty slot, moving the
  toggle into its user menu. No other consumer is known.

  *Why breaking rather than additive.* The additive form — keep rendering the
  toggle when no slot is passed — was on the table and was rejected by the
  developer on 2026-09-15. It would have left the one case the slot exists for
  unreachable: an app that wants the position **empty** because its toggle
  lives in the user menu could not say so, and would still ship two toggles.
  „Empty" has to be expressible, and a default that fills the slot cannot
  express it.

  *`ThemeToggle` gained `id`*, landing on the `role="group"` element — the
  only part of the component a consumer has reason to address from outside
  (`aria-controls`, a skip link, a scroll target). The option buttons stay
  unaddressable: they are internals. No default id is generated; a generated
  one would change between renders and could never be pointed at.

  *The label-forwarding gap is closed by deletion, not by forwarding.* The
  open item was that `AppShellLayoutProps` picks only `menuLabel | drawerLabel`
  from `AppShellProps`, so none of `ThemeToggle`'s four label props reached the
  toggle the template mounted — German-only labels in a bilingual app. With the
  template no longer mounting a toggle, the consumer constructs its own element
  and passes the labels (and the `id`) directly; four forwarding props would
  now be dead API. `AppShellLayoutProps` therefore gained exactly one prop and
  lost none.

  *Side effect worth having: the shell no longer needs a `ThemeProvider`.*
  Because it mounted a `ThemeToggle`, `AppShellLayout` used to require the
  provider, and an app that had never mounted one learned that from a runtime
  throw (`useTheme must be used within a ThemeProvider`) raised by a template
  whose props say nothing about theming — a complaint from JustRAG's adoption
  (KI-778). Nothing in the shell chain (`AppShell`, `Sidebar`, `Container`)
  calls `useTheme`, so from 0.26.0 the shell renders without a provider;
  asserted in `app-shell-layout.test.tsx`. The dependency did not disappear,
  it moved to where it is visible: the call site that puts a toggle in the
  slot still needs the provider around it.

  *Slot geometry.* The slot region takes the width the label leaves
  (`flex-1`) and aligns content to the right, so a single control sits exactly
  where the hardcoded toggle sat; several controls form a row (`gap-2`). A
  search field that should fill or centre the space says so on its own element
  (`w-full max-w-md mx-auto` — auto margins beat `justify-end`), which means
  „centred in the space after the label", not „centred in the viewport". The
  wrapper is rendered only when the slot is filled.

  *Version.* Breaking, but 0.x, so it is a minor — the same call this repo made
  in 0.25.0, where `size="narrow"` → `size="reading"` broke every call site
  that used it and shipped as a minor. The package.json bump belongs in its own
  `chore(release): 0.26.0` commit, as in 0.22.0–0.25.0.

- **0.25.0** — **`Container` names three page widths instead of two, and the
  sizes now name a role.** KI-751. The gap was that 1440px is a *page maximum*
  and 672px a *reading measure*, with nothing in between for the width most
  pages actually want — so a consumer aligning a page with its own content
  column had to write `className="max-w-[1000px]"` on a `Container`, which
  `layout-only-classname` **structurally cannot see**: the rule only checks
  `DS_CONTROLS` in `eslint-plugin/index.js` (ten controls, no composition
  components — KI-711). It passes lint silently, and the width scale becomes
  advisory.

  *The new width is 1000px, measured rather than picked.* The content columns
  JustRAG used at the time: `.home-view__section` and
  `.home-view__grid--main` **1000px** (`web/src/components/HomeView.css:140`
  and `:247`), `GlobalKbSettings` 900px, `Profile` and `StudioWorkspace` 800px,
  `.admin-container` `min(1600px, 95vw)`. Between `reading` (672px) and
  `page` (1440px) there
  are 800, 900 and 1000 twice — and 1000 is the column the next page to move
  (KI-750, JustRAG's legal pages) was asked to line up with. `max-w-5xl`
  (1024px) would have been the tidier number and would have missed that
  alignment by 12px a side, which is exactly the `max-w-[1000px]` this release
  exists to remove.

  *The sizes are `page` / `content` / `reading`, renamed from `default` /
  `narrow`.* Positional names gave no answer to "which one do I want", which is
  how the arbitrary value got written in the first place; a third positional
  name would have made it worse. **No width moved** — `page` is the unchanged
  1440px and `reading` the unchanged 672px, both pinned by the CSSOM tests.
  The migration is complete and verified: the only call site in this repo was
  `FormLayout` (`size="narrow"` → `size="reading"`), and **neither consumer
  imports `Container` at all** — both reach it through templates, and
  `grep -rn 'size="narrow"'` finds nothing in either. A consumer that did pass
  the old name breaks as a **type error**, not silently. Earlier entries in
  this changelog still say `size="narrow"`; that is the historical record of
  what shipped then, not a live API.

  *Three tokens, one pattern.* `--max-width-container-content: 1000px` and
  `--max-width-container-reading: 42rem` join `--max-width-container-max`, and
  all three variants reference them as `max-w-(--max-width-container-*)` — the
  file previously mixed a token (`default`) with a bare Tailwind step
  (`narrow`). Tailwind 4 *does* generate `max-w-container-max` from the same
  token (measured, tailwindcss 4.3.2 against this package's `tokens.css`; the
  old comment in `container-variants.ts` claiming there is no `--max-width-*`
  namespace was wrong), but the arbitrary-variable form is the one to use
  because of **tailwind-merge**, which `cn()` runs on every `Container`:
  measured with tailwind-merge 3.6.0,
  `max-w-(--max-width-container-content) max-w-3xl` collapses to `max-w-3xl`,
  while `max-w-container-content max-w-3xl` keeps **both** classes — a custom
  theme key is not in its `max-w` conflict group, so a call site's own width
  would stop winning and CSS source order would decide. That mechanism is now
  pinned by the `CallSiteWidthStillWins` story. `reading` is in `rem` on
  purpose: it is a *text* measure and should scale with the user's font size,
  while `page`/`content` bound device space (cards, grids, tables).
  `--max-width-container-max` keeps its name although its variant is called
  `page`, because it is published: a rename would silently break any
  `max-w-container-max` a consumer writes itself.

  *Measured line lengths, so the next page picks the right width.* In Chromium,
  Inter 16px, German legal prose: `page` 1360px text measure → ~181
  characters/line, `content` 920px → ~121, `reading` 592px → ~74. WCAG 1.4.8
  (AAA) caps a line at 80, so **`content` is a page width, not a prose
  measure** — running text belongs in `reading`. Both numbers and the rule are
  in the new `container.mdx`, together with the reason not to reach for
  `className`; `COMPONENT_GUIDELINES.md` carries the short form as an
  enforceable rule.

  3 new story tests (391 → 394: `AllSizes`, `AllSizesDark`,
  `CallSiteWidthStillWins`), all asserting the **computed** `max-width` through
  the CSSOM rather than a class string — a class assertion would stay green if
  the utility compiled to nothing, which is the actual failure mode here.
  Mutation-verified: 4 mutations, 4 killed. The tag is a separate step.
- **0.24.0** — **one rule for the page heading, and every element with a
  user-agent margin now pins it.** Two findings from a consumer's template
  adoption, both confirmed by independent reviewers (KI-693/KI-714), fixed
  together on KI-736.

  *Who owns the page heading.* Eight templates had **four** behaviours: a
  `div` title (`AuthLayout`), a forced unreachable `<h1>`
  (`DashboardLayout`, `FormLayout`, `TableLayout`), a forced `<h1>` **plus** a
  hardcoded `<h2>` per section (`SectionedGridLayout`), and no heading at all
  (`AppShellLayout`, `ChatLayout`, `WorkspaceLayout`). The cost was already
  shipped: two admin pages that correctly adopted `DashboardLayout` came out
  with **two `<h1>`s**, because they render inside a frame whose own `<h1>` is
  the page title — a fresh WCAG 1.3.1 failure caused by using the library as
  documented. The rule is now written down (COMPONENT_GUIDELINES.md →
  "Page headings: who owns them"): a template renders its `title` as a real
  heading, and the call site owns the **level** through one prop,
  `headingLevel: 1 | 2 | 3 | 4 | 5 | 6` (new exported type `HeadingLevel`), on
  `PageHeader`, `DashboardLayout`, `FormLayout`, `TableLayout`,
  `SectionedGridLayout` and `AuthLayout`. A number and not `as="h2"` so the
  prop can never render a non-heading, and so a template with two heading roles
  can *derive* the inner one: `SectionedGridLayout`'s sections are
  `headingLevel + 1` (clamped at 6) instead of a second hardcoded level — that
  double behaviour was the bug. `CardTitle` gains `asChild` (new
  `CardTitleProps`) so a card title can be a heading where the card really is a
  titled section, while staying a `div` by default.

  **Purely additive: every default is frozen at today's output, and none of the
  365 pre-existing tests changed.** `PageHeader` and the three templates that
  use it still render `<h1>`; `SectionedGridLayout` still renders `<h1>` +
  `<h2>`; `AppShellLayout.pageLabel` stays a `<p>` (it is chrome — a location
  label, not the page heading, and an `<h1>` there would sit next to the content
  template's). `AuthLayout` is the one template that still contributes **no**
  heading by default, and not out of caution: a shipping consumer passes its own
  `<h1>` *element* into the `title` slot precisely because the slot never was a
  heading, so a default heading would nest one inside the other. Whether that
  default should flip to `1` in a future major is an owner decision and is open
  on the card.

  *Upgrading does not close the double-`<h1>` by itself — the fix is opt-in.*
  Frozen defaults are the paragraph above; this is their consequence. A
  template nested in a frame that already owns the page `<h1>` keeps emitting a
  second one after the pin bump, so the WCAG 1.3.1 failure described above
  stays live until the **call site** passes `headingLevel={2}` on the nested
  template. That one prop per nested page is the entire required action, and
  nothing in this release performs it. Pages that legitimately own their `<h1>`
  need no change — that is the trade the frozen defaults buy. The consumer that
  reported the defect has not adopted the prop (verified at the time of
  writing: zero `headingLevel` occurrences in its source), so on this release
  its two nested admin pages still carry two `<h1>`s.

  *The missing margin utilities.* `PageHeader`'s `<h1>` and `<p>` carried size,
  weight and colour but **no margin**, so an app that reverts element margins in
  `@layer base` (any app keeping its own prose styling next to Tailwind
  Preflight) leaked the user-agent margin into the component — **16.08 px** on
  the heading, measured in production and reproduced here. This refutes a claim
  a consumer's own `index.css` makes, that the revert cannot reach DS components
  because every DS element carries an explicit utility: true for size and
  weight, false for margin. An audit of **every** element this package renders,
  against the user-agent margins measured in Chromium, found **ten** such
  elements in six files — `PageHeader`'s heading and description, `CodeBlock`'s
  `<pre>`, `FormDescription` and `FormMessage`, `DialogTitle` (Radix renders an
  `<h2>`) and `DialogDescription` (a `<p>`), `ToastViewport` (Radix renders an
  `<ol>`, whose margin offsets a `bottom-0` fixed bar by 16 px),
  `AppShellLayout`'s page label, and `SectionedGridLayout`'s section heading.
  All ten now carry `m-0`, which sits in the `utilities` layer: it changes
  nothing where Preflight is intact, and it wins against a consumer's revert
  **as long as that revert is layered**. Being layered is the condition, not
  the `base` name — an unlayered declaration outranks every layered one of
  equal importance, so a reset written outside any `@layer` still defeats `m-0`
  (measured; only an `!important` utility would win there, and this package
  ships none). `@layer base` is the shape the measured consumer has, and the
  shape this release fixes. Everything else was measured clean: `TableCaption`
  already carried `mt-4`, and
  `<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>`/`<li>` plus every
  `div`/`span`/`button`/`input`/`label`/landmark element have a user-agent
  margin of zero. The invariant is now pinned by a
  `Foundations/UA-Margin-Reset` story that installs the reset the way a
  consuming app does (an `@layer base` `margin: revert`) and measures the
  computed margins in Chromium, with two **control** elements that must move —
  so a green run cannot mean the reset never arrived. The consumer can drop its
  `[&>header_h1]:m-0` workaround once it bumps the pin.

  *What a consumer actually sees on upgrade.* Exactly one of the ten moves
  visibly today, and it is not the one the 16.08 px figure points at:
  **`FormDescription` and `FormMessage`**. Both are `<p>` at `text-sm`, the
  measured consumer's field row renders both with no local margin workaround,
  and its `@layer base` revert reaches them — so help and error text loses
  1 em (**14 px**, measured in Chromium) above and below and tightens toward
  its field: the gap between an input and its help text goes 18 px → 4 px, and
  because `FormItem` is a flex column those margins never collapsed, so a row
  carrying both help and error text loses about 56 px of height. A wanted
  correction, but a visible one — re-check field spacing after the bump.
  `PageHeader`'s heading and description, where the 16.08 px was measured, will
  **not** move there: all three `DashboardLayout` call sites already carry
  `[&>header_h1]:m-0 [&>header_p]:m-0`, so this only makes those workarounds
  redundant. And `CodeBlock`'s `<pre>`, `DialogTitle`/`DialogDescription`,
  `ToastViewport`, `AppShellLayout`'s page label and `SectionedGridLayout`'s
  section heading have **no consumer today that reverts element margins** —
  their fix is prospective, right for the next adopter and a no-op now, which
  includes the concern that `ToastViewport`'s `m-0` would shift a fixed
  `bottom-0` toast stack by 16 px. That asymmetry is why one pair is named here
  instead of a list of ten.

  Also fixed: this repo's own `DashboardLayout` story jumped from the
  template's `<h1>` straight to `<h4>` on its card titles, which axe-core
  reported as `heading-order` on that story **and** on the `AppShellLayout`
  story that composes it. Both were on the pre-existing-axe-failures list; both
  are gone (measured with axe-core 4.12.1, `heading-order` now returns zero
  violations on both stories). The `color-contrast` finding on the same story's
  `.opacity-70` line is deliberately untouched — that belongs to the axe card,
  and the a11y gate stays at `test: 'todo'`.

  26 new tests (365 → 391), all mutation-verified: 31 mutations, 31 killed.
  The version bump and tag are a separate step.
- **0.24.0** — `AuthLayout` gets a **`width` prop**, because its column
  width was unreachable from every call site: the `max-w-md` sat on the inner
  column while a consumer's `className` merges into the root element. A
  consumer's legal pages (terms of use, accessibility statement, privacy
  statement) silently went 720px → 448px on adopting the template, and the
  width was rejected at visual QA. Two named steps on `authLayoutVariants`
  (new export), both Tailwind steps rather than arbitrary values:
  `default` = `max-w-md` (448px, **unchanged** — no existing login page moves)
  and `prose` = `max-w-2xl` (672px) for long-form copy inside the card.
  `max-w-2xl` and not `max-w-3xl` for two independent reasons: it is the step
  this system already names for a reading column (`Container size="narrow"`
  *is* `max-w-2xl`, so a wide `AuthLayout` matches a `FormLayout` column
  instead of inventing a second reading width), and WCAG 1.4.8 (AAA) caps a
  line at 80 characters — minus the Card's `p-6` the text measure is 624px at
  `2xl` against 720px at `3xl`. So `prose` is deliberately 48px *narrower*
  than the 720px it replaces. Purely additive: no existing prop, class or
  export changes. Four new stories (both widths × both themes, the long-prose
  legal case included, plus the rejected 448px state kept for comparison)
  measure the **computed** `max-width` through the CSSOM in Chromium rather
  than asserting a class string. `AuthLayout` is the **only** template with
  this defect — the other five take their width from `Container`, where
  `className` reaches it. The version bump and tag are a separate step.
- **0.23.0** — *Skipped.* The tag was pushed at the commit before the release
  commit (the version bump had been rejected by the commit-msg hook), so
  `v0.23.0` points at a tree whose `package.json` still reads `0.22.1`. Tags
  that are already public are not moved; the release went out as 0.23.1
  instead. `v0.23.0` carries the same component code and is safe but
  mislabelled — do not pin it.
- **0.23.1** — The release JustRAG's adoption waits on: six new exports plus
  consumer-controllable theming. **New primitives:** `Tabs` (APG tabs pattern),
  `Table` (shadcn shape, deliberately no sticky header), `Tooltip` (APG tooltip
  pattern), and the three pane primitives `SidePanel`, `ResizeHandle`,
  `BottomTabBar` — the parts JustRAG hand-built as `SidebarShell`, two inline
  resize handles and `MobileTabBar`. `ResizeHandle` carries
  `role="separator"` + `aria-controls`, completing the APG Window Splitter
  pattern. **New templates:** `WorkspaceLayout` (3-pane workspace with mobile
  pane switching; **standalone by design** — never nested in `AppShellLayout`,
  where two chrome columns would collide) and `SectionedGridLayout` for grouped
  collapsible card grids. Consumer-controllable theming + overridable a11y
  labels (KI-562, unblocks the bilingual JustRAG). **ThemeProvider controlled
  mode:** new optional props `theme` + `onThemeChange` (consumer owns the state; the
  provider reads/writes no localStorage, still resolves "system" and stays the
  single writer of `<html data-theme>`) and `storageKey` (uncontrolled
  localStorage key, default `"theme"`). Uncontrolled behavior is unchanged.
  **Label props** (defaults = previous hardcoded German strings, zero breaking
  change, following the `navLabel` precedent): `AppShell` `menuLabel` /
  `drawerLabel` (forwarded by `AppShellLayout`), `DialogContent` `closeLabel`,
  `ThemeToggle` `themeLabel`/`lightLabel`/`systemLabel`/`darkLabel`, `Avatar`
  `onlineLabel`. Migration paths + recommendation for apps with their own
  theme context in Storybook „Theming".
- **0.22.1** — Tooling and docs round, opening the JustRAG adoption. **No
  change to the published surface:** `dist/` components and `src/tokens.css`
  are untouched, which is why this is a patch — `components.json` and the
  `@/*` alias are repo tooling and are not in `package.json`'s `files` list.
  **shadcn CLI wired** (`components.json` + the `@/*` path alias in
  `tsconfig.json`/`vite.config.ts`), so `npx shadcn@latest add <component>`
  works in this repo. **Canonical normalisation docs** in
  COMPONENT_GUIDELINES.md → „Generating a component with the shadcn CLI": a
  28-row shadcn→JLU token mapping table (every token grep-verified against
  `src/tokens.css`; `chart-5` and the whole `sidebar-*` family are recorded as
  *absent* rather than mapped to an invented name), the rule that the CLI's
  token injection into `src/tokens.css` is always reverted plus three guardrail
  greps, and the post-generation checklist as six ordered steps. §4 and §6 now
  reference that one copy instead of restating it (and a wrong „see §3"
  cross-reference is fixed). Two traps recorded while verifying: `rounded-md`
  and `rounded-sm` *compile* from Tailwind's default theme and are therefore
  silent non-tokens, and `--color-secondary` / `--color-on-secondary` exist but
  have no dark-block override and no component using them — the secondary
  action pair is `secondary-container` / `on-secondary-container`. Also
  app-neutral fixtures in the remaining stories and tests.
- **0.22.0** — *(backfilled: this release shipped without a changelog entry,
  contrary to the rule at the top of this section — reconstructed from
  `v0.21.0..v0.22.0`.)* App-chrome redesign round (PR #4). **Theming:**
  white/black chrome surfaces, dimmer dividers, filled fields. **`Card`:**
  `interactive` hover now highlights the border instead of moving the card (no
  layout shift). **`DashboardLayout`:** toolbar above the header, narrow-safe
  demo cards. **`AppShellLayout`:** new `pageLabel` bar with the `ThemeToggle`
  on the right. **New component `SidebarUserMenu`** (name, role, chevron).
  **Storybook:** generic demo copy instead of product branding.
- **0.21.0** — Consumer-integration round, from the JustRAG token migration.
  **Install without a token:** added `prepare` to `package.json`, so
  `npm install github:KI4JLU/JLU-Design-System#v0.21.0` builds `dist/` on
  install. `npm.pkg.github.com` requires auth even for public packages; the
  git path needs no registry, no PAT, no `.npmrc` (see README). Note that
  `prepare` also runs on every local `npm install`/`npm ci` in this repo.
  **Visual delta (dark mode):** `--color-primary` now flips to a light accent
  in dark (`blue-200`) with `--color-on-primary` = `blue-900`, and
  `primary-hover`/`-active` move one step lighter (`blue-100`/new `blue-50`
  primitive). Previously `--color-primary` stayed `#0056b3` in both themes
  while hover/active already lightened — self-contradictory, and `text-primary`
  on a dark surface scored 1.4:1–2.6:1 depending on the container. Now 10.8:1
  as text on `surface` (worst case 6.6:1 on `surface-container-highest`) and
  9.8:1 as a filled surface. Affects Button, NavItem, ChatBubble, Checkbox, Switch,
  SegmentedControl in dark; all Chromatic dark baselines change.
  `--color-primary-container` is deliberately untouched.
  **Elevation:** fourth step `shadow-modal` (Dialog + AppShell drawer, which
  previously shared `shadow-overlay` with dropdowns), and all four steps now
  gain opacity in dark (0.05 → 0.4 on step 1). The values moved into an
  `--elevation-*` ramp because Tailwind *inlines* `@theme` shadow values
  instead of referencing them — a `--shadow-*` override in
  `[data-theme="dark"]` would have had no effect. Colors are unaffected
  (`bg-primary` does compile to `var(--color-primary)`).
  **Scrim:** new `--color-scrim` token; `Dialog` uses `bg-scrim/50` instead of
  `bg-black/50`, and `no-hardcoded-colors` now flags translucent
  `bg-black/<n>` (opaque `black`/`white` stay allowed).
  **No `--color-*-rgb` tokens:** documented `color-mix(in srgb, …)` and
  `bg-primary/10` as the way to build tints, since a mirrored RGB triplet
  would have to be hand-synced with the primitive and would go stale silently.
- **0.20.0** — Added `FilterMenu` (labeled filter/sort dropdown button,
  `src/components/filter-menu.tsx`) and `ListToolbar` (responsive
  search + filter/sort row, `src/components/list-toolbar.tsx`).
  `DashboardLayout` gained a `toolbar` slot (rendered through `PageHeader`'s
  existing children slot — the same contract `TableLayout.toolbar` already
  had). Replaces a hand-rolled search toolbar and dropdown composition with
  one documented pattern.
- **0.19.0** — Layout layer: primitives `Stack`, `Grid`, `Container`,
  `PageHeader`, `Sidebar`, `AppShell` (token-only layout values, responsive
  behavior built in — sidebar collapses into a Radix-Dialog drawer below lg)
  and page templates `AppShellLayout`, `AuthLayout`, `DashboardLayout`,
  `FormLayout`, `ChatLayout`, `TableLayout` under `src/templates/` (slot-based,
  layout-composition only). Storybook group `Templates/` with portable-story
  content + MDX docs per template; Chromatic workflow with a per-template mode
  matrix (light/dark × desktop/mobile); template contribution process in §6.
  `cn()` classGroups extended with the named spacing tokens (`gap-stack-md` vs
  `gap-gutter` now merge correctly). New `Logo` component formalizes the
  platform wordmark („JLU [API]" / „JLU [RAG]") — used
  in the AppShell/Auth logo slots. New **brand tokens** carry the brand
  template's exact values: primitives `--p-blue-700` (#0056b3) /
  `--p-blue-800` (#003366); semantic `--color-brand` + `--color-on-brand`
  (badge, deliberately theme-invariant like `code-surface`) and
  `--color-brand-wordmark` (#003366 light / `--p-gray-125` dark). The brand
  blue is also the new **primary base**: every semantic token that referenced
  `--p-blue-600` (#0052ff) — `primary`, `primary-container`, `surface-tint`,
  `focus-ring`, `chart-1`, dark `chart-2` — now points at `--p-blue-700`
  (#0056b3), so brand and primary action share one color. Visual delta:
  primary buttons/active nav shift from vivid blue to the deeper brand blue
  (white-on-primary contrast improves). `--p-blue-600` stays in the palette,
  currently unreferenced. AuthLayout's primary documented pattern is SSO
  (OIDC/Keycloak, single sign-in button); email/password is the local-account
  fallback. *(Entries 0.9.0–0.18.1 were tracked on the board and in
  Storybook; this file's changelog resumes here.)*
- **0.8.1** — `layout-only-classname` refinement: single-side paddings
  (`pl-9` icon insets) count as layout and are no longer flagged; only
  symmetric `p-/px-/py-` shrinking is skin.
- **0.8.0** — New lint rule `design-system/layout-only-classname` (warn):
  skin classes on design-system controls (paddings, font sizes/families,
  line-height, wrap/truncate) are flagged — className is layout-only, and
  controls are never shrunk to fit (guidelines rules 4+5, prompted by the
  squeezed three-button footer on the connector cards).
- **0.7.0** — Transferred former call-site exceptions into the system:
  Button `destructive-outline`, Input/Textarea `inline` variant (shared
  `fieldVariants` cva), `CodeBlock` (token-backed fixed-dark code viewer with
  copy), `SegmentedControl`. New `code-surface` tokens (deliberately
  theme-invariant — no dark-block override).
- **0.6.0** — Added `Badge`: the status chip. `tone` speaks the semantic
  status vocabulary, `appearance` covers both recurring shapes — filled
  container pill (status labels, KPI deltas) and inline tone-colored
  icon+text (health checks). Replaces hand-rolled chips.
- **0.5.1** — Default `--radius-action` changed from `full` to `lg`: stock
  buttons keep their familiar rounding and the sidebar NavItems adopt it —
  the first real use of the one-dial radius token.
- **0.5.0** — Semantic control radii: new tokens `--radius-action`
  (Button + NavItem, default `full`) and `--radius-field` (Input/Textarea,
  default `lg`). One token edit now changes the radius of all action controls
  together. Visual delta: stock buttons are pill-shaped (previously
  `rounded-lg`), matching the sidebar and the app's dominant pattern.
- **0.4.0** — Added `MenuItem`: the standard row for dropdown menus,
  comboboxes, and popover menus (`selected`, keyboard `highlighted`,
  `destructive`, `asChild`). Replaces four almost-identical hand-rolled row
  styles (filter/sort dropdowns, model combobox, sidebar user menu) with one
  documented look.
- **0.3.0** — Added `NavItem` (sidebar/menu navigation row): levels top/sub,
  active state with `aria-current="page"`, `asChild` for router links.
  Formalizes the sidebar pattern so apps carry no skin classes
  and Storybook matches the apps 1:1. New rule documented in
  COMPONENT_GUIDELINES: `className` on shared components is layout-only.
- **0.2.1** — Fix: `cn()` now uses `extendTailwindMerge` configured with our
  custom font-size scale (`text-body-base`, `text-label-sm`, …) and elevation
  shadows. Plain tailwind-merge lumped custom sizes and custom colors into one
  conflict group and silently dropped color classes (nav buttons lost their
  active `text-on-primary`, so currentColor icons didn't invert). Regression
  tests added. **Keep the classGroups lists in sync when adding scale tokens.**
- **0.2.0** — Added `Switch` (Radix) and `Textarea` components (+ stories,
  tests). New chart-series tokens `--color-chart-1..4` + `--color-chart-track`
  (light + dark; new primitive `--p-blue-300`) so SVG charts in consumers can
  drop hardcoded hex and become theme-aware.
- **0.1.0** — Extraction (Phase 5): moved tokens, the 7 components, theme
  runtime, and the ESLint plugin out of the app they were built in into this
  package.
  Replaced Ladle with Storybook (autodocs, a11y addon, MDX docs, theme
  toolbar). Added unit tests (Button, Form a11y wiring) and CI + publish
  workflows. No component/token changes — value-exact move.
- **Phase 4** — Enforcement layer: ESLint plugin
  (`no-hardcoded-colors` = error, `no-raw-ui-elements` = warn) wired into CI
  lint; Ladle workbench; CODEOWNERS review gate.
- **Phase 3** — Theme switching (light/dark/system via `ThemeProvider` +
  `ThemeToggle`, `data-theme` on `<html>`, no-flash script). Migrated all
  screens of the app to shared components + semantic tokens. Wrote
  [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md).
- **Phase 2** — Shared UI components on shadcn/ui patterns (Button, Card,
  Input, Label, Dialog, Form field primitives), styled with semantic tokens;
  Radix primitives installed. First screens migrated.
- **Phase 1** — Two-layer refactor completed: all light + dark semantic color
  tokens reference primitives (`var(--p-*)`); zero literal hex left in the
  semantic layer.
- **Phase 0** — Primitive/semantic token layering; status, interaction-state,
  and elevation tokens; shadcn/ui foundation (`cn()`, `components.json`);
  governance doc authored.

