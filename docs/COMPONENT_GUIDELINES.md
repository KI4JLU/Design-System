# Component Usage Guidelines

How to build UI in this app. The rules themselves are records in
[`rules/`](../rules/INDEX.md), one per rule with its ID; this page shows how to
use the components and points to the records. PRs that violate an accepted rule
are sent back. See [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) for tokens and
governance.

## The three rules

1. **Use shared components** — [CMP-01](../rules/CMP-01.md).
2. **No hardcoded colors** — [TOK-01](../rules/TOK-01.md).
3. **No manual `dark:` color variants** — [TOK-02](../rules/TOK-02.md).
4. **`className` on shared components is layout-only** — [CMP-02](../rules/CMP-02.md).
5. **Controls are never shrunk to fit** — [CMP-03](../rules/CMP-03.md).

## Colors → tokens cheat sheet

Which token is for what: [TOKENS.md](./TOKENS.md), generated from
[`src/tokens.css`](../src/tokens.css). Storybook's „Tokens" page shows the same
list with light and dark samples.

Prefer the component where there is one: `<Card>`, `<Button>`, `<Logo>` and the
fields set their tokens themselves. A delete or remove action always uses a
destructive variant ([Delete and remove actions](#delete-and-remove-actions)).

If you need a color with no matching token, **don't invent a hex** — propose a new
token via the process in DESIGN_SYSTEM.md §6.

## Generating a component with the shadcn CLI

`npx shadcn@latest add <component>` is the preferred way to start a new
component (wired via [`components.json`](../components.json); it writes flat
into `src/components/`). What it emits is **shadcn's** vocabulary, not ours —
generated files are normalised before merge. This section is the canonical
reference for that normalisation; DESIGN_SYSTEM.md §4/§6 point here rather than
restating it.

### Premade components first — a standing rule

Moved to the rule record [CMP-04](../rules/CMP-04.md).

### Hand-built components follow the registry contract

Moved to the rule record [CMP-05](../rules/CMP-05.md).

### shadcn → JLU token mapping

The CLI styles components against its own Tailwind-4 CSS-variable set
(`bg-background`, `text-muted-foreground`, `border-input`, …). Re-point every
one of them to a JLU semantic token. Every `--color-*` / `--radius-*` /
`--shadow-*` name below was checked to exist in
[`src/tokens.css`](../src/tokens.css); "none" means the concept has **no** JLU
equivalent and needs a token proposal (DESIGN_SYSTEM.md §6), not an invented
name.

**The authoritative list is the CLI's own diff, not this table.** Read what the
run actually injected into `src/tokens.css` (see the next subsection) — any
variable in that diff which is missing below is unmapped: treat it as "no token
yet, open a card" instead of guessing a counterpart.

| shadcn variable → utility | JLU utility | Backing token in `src/tokens.css` + note |
|---|---|---|
| `--background` → `bg-background` | `bg-surface` | `--color-surface`. `--color-background` also exists and holds the same primitive, but `surface` is the documented M3 vocabulary every component uses — keep one name. |
| `--foreground` → `text-foreground` | `text-on-surface` | `--color-on-surface`. |
| `--card` → `bg-card` | `bg-surface-container-lowest` | `--color-surface-container-lowest`. No `--color-card`. A card is a *raised* surface, not the page: pair with `border-outline-variant` + `shadow-card`, as [`card.tsx`](../src/components/card.tsx) does. |
| `--card-foreground` → `text-card-foreground` | `text-on-surface` | `--color-on-surface`. No separate token — `on-surface` is the correct text color on a container. |
| `--popover` → `bg-popover` | `bg-surface-container-lowest` + `shadow-overlay` | `--color-surface-container-lowest`, `--shadow-overlay`. No `--color-popover`. A floating panel is the *same* color as a card; the **elevation** distinguishes it — `popover.tsx`, `dropdown-menu.tsx` and `select.tsx` all use exactly this pair. |
| `--popover-foreground` → `text-popover-foreground` | `text-on-surface` | `--color-on-surface`. |
| `--primary` → `bg-primary` | `bg-primary` | `--color-primary`. Name coincides, value does not: ours is the brand blue and it **inverts in dark** (light accent on dark text), so never pair it with a literal white. |
| `--primary-foreground` → `text-primary-foreground` | `text-on-primary` | `--color-on-primary`. |
| `--secondary` → `bg-secondary` | `bg-secondary-container` | `--color-secondary-container`. **Not** `bg-secondary`: `--color-secondary` exists but has *no* dark-block override and is used by no component, so a control styled on it would not switch theme. The secondary *action* pair is the one in [`button-variants.ts`](../src/components/button-variants.ts). |
| `--secondary-foreground` → `text-secondary-foreground` | `text-on-secondary-container` | `--color-on-secondary-container` (has a dark override). `--color-on-secondary` exists too — same reason not to use it. |
| `--muted` → `bg-muted` | `bg-surface-container` | `--color-surface-container`. No `--color-muted`. If the generated usage is really a row *hover/highlight* fill rather than a quiet panel, use `bg-surface-container-high` — that is what our menu/select/dropdown rows use. |
| `--muted-foreground` → `text-muted-foreground` | `text-on-surface-variant` | `--color-on-surface-variant`. Same role, different naming logic: shadcn names the *surface* ("muted"), we name the *relationship* — text **on** a surface, the quieter variant. Not for placeholders: those take `placeholder:text-placeholder` (`--color-placeholder`, [`field-variants.ts`](../src/components/field-variants.ts)), which stays apart from typed text in dark mode and at contrast `more`. |
| `--accent` → `bg-accent` | `bg-surface-container-high` | `--color-surface-container-high`. No `--color-accent`, and none is wanted: shadcn's `accent` is not a brand accent — it is the hover / keyboard-highlight fill of menu rows, which is `surface-container-high` in `dropdown-menu.tsx`, `select.tsx`, `menu-item-variants.ts` and Button's `ghost`/`outline` hover. |
| `--accent-foreground` → `text-accent-foreground` | `text-on-surface` (i.e. leave the resting text color) | `--color-on-surface`. Our rows do **not** recolor text on hover, only the fill changes — do not invent an `on-accent`. |
| `--destructive` → `bg-destructive` / `text-destructive` | `bg-error` / `text-error` | `--color-error`. Prefer `<Button variant="destructive">` over restyling. If the generated file puts a literal `text-white` on a destructive surface, that is a re-point too → `text-on-error`. |
| `--destructive-foreground` → `text-destructive-foreground` | `text-on-error` | `--color-on-error`. |
| `--border` → `border-border` | `border-outline-variant` | `--color-outline-variant`. No `--color-border`. Stronger line: `border-outline` (`--color-outline`). |
| `--input` → `border-input` | `border-outline-variant` | `--color-outline-variant`. shadcn's `input` is only the field *border* color, not a fill; `field-variants.ts` frames Input/Textarea with exactly this. |
| `--ring` → `ring-ring`, `outline-ring/50` | `ring-focus-ring` | `--color-focus-ring`. Keep our focus recipe: `focus-visible:ring-2 focus-visible:ring-focus-ring` (plus `focus-visible:ring-offset-2 focus-visible:ring-offset-surface` on controls). |
| `--radius` → `rounded-sm` / `rounded-md` | `rounded-action` (buttons, nav rows) · `rounded-field` (Input/Textarea) · `rounded-xl` (cards, popovers, menus) | `--radius-action`, `--radius-field`, `--radius-xl`. **Silent-divergence trap:** `rounded-md`/`rounded-sm` *compile* — `--radius-md: .375rem` and `--radius-sm: .25rem` come from Tailwind's own default theme, verified in the built CSS, **not** from `src/tokens.css`, which defines only `--radius-DEFAULT`, `-lg`, `-xl`, `-full`, `-action`, `-field`. A leftover `rounded-md` therefore looks fine and is not a token. (shadcn centres its radii on a single `--radius`; the exact derivation depends on the CLI version — read the diff, don't assume.) |
| `--chart-1` … `--chart-4` → `fill-chart-1`, `stroke-chart-2`, `bg-chart-3` | same names | `--color-chart-1` … `--color-chart-4`. Names coincide; values are ours and lighten in dark. We additionally have `chart-track` (donut/bar backgrounds), which shadcn has no equivalent for. |
| `--chart-5` | **none — no token yet, open a card** | Our series ramp stops at 4. A 5th series needs a primitive + a light *and* dark value through DESIGN_SYSTEM.md §6 — do not reuse `chart-track` (it is a background, not a series) and do not add a hex. |
| `--sidebar` → `bg-sidebar` | `bg-surface-container-lowest` | **No `sidebar-*` tokens exist, deliberately.** Our [`SidePanel`](../src/components/side-panel-variants.ts) uses the ordinary surface vocabulary. |
| `--sidebar-foreground` | `text-on-surface` | `--color-on-surface`. |
| `--sidebar-primary` / `--sidebar-primary-foreground` | `bg-primary` / `text-on-primary` | `--color-primary` / `--color-on-primary`. This is the active top-level row in [`nav-item-variants.ts`](../src/components/nav-item-variants.ts). |
| `--sidebar-accent` / `--sidebar-accent-foreground` | `bg-secondary-container` / `text-on-secondary-container` | `--color-secondary-container` / `--color-on-secondary-container`. NavItem's hover and its active *sub*-level row. |
| `--sidebar-border` | `border-outline-variant` | `--color-outline-variant`. |
| `--sidebar-ring` | `ring-focus-ring` | `--color-focus-ring`. |

A generated `sidebar` component that wants the whole `sidebar-*` block as its
own palette is a **token proposal** (DESIGN_SYSTEM.md §6), not a local hex and not a new parallel
vocabulary: the sidebar is chrome built from the same surfaces as everything
else, which is why one theme change moves it too.

### The CLI's token injection into `src/tokens.css` is reverted

`components.json` points the CLI at `"css": "src/tokens.css"` with
`cssVariables: true`, so `shadcn add` will **write its own token block into our
token file** (its `--background`, `--card`, `--muted`, `--sidebar-*`, `--radius`
… with literal color values). That injection is always reverted — keep the
component file, drop the CSS. `src/tokens.css` has exactly one vocabulary, and
every semantic token references a primitive (`var(--p-*)`); a second, literal
palette sitting next to it is how the two silently drift apart.

Reviewer guardrail (from DESIGN_SYSTEM.md §2) — must return **nothing**:

```bash
grep -nE '^\s*--(color|shadow)-[a-z-]+:\s*#' src/tokens.css
```

That one catches a literal **hex**. The CLI's block does not necessarily use
hex, so check the injected *names* and non-hex color functions too — both must
also return nothing:

```bash
grep -nE -- '--color-(card|popover|muted|accent|destructive|ring|input|border|sidebar)' src/tokens.css
grep -nE 'oklch\(|@theme inline' src/tokens.css
```

All three are clean on the current file — a hit means a `shadcn add` was merged
without reverting its injection.

### Post-generation checklist

Run these in order on every file `shadcn add` produced, before the PR:

1. **Re-point the tokens.** Replace every shadcn color/radius utility using the
   mapping table above. A concept with no JLU token stops here: propose the
   token (DESIGN_SYSTEM.md §6) or open a card — never a hex, never a raw Tailwind palette class
   (`no-hardcoded-colors` is an ESLint **error**, but `rounded-md` and
   `bg-background` pass lint, so this step is a *read*, not just a lint run).
2. **Revert the `src/tokens.css` injection** and run the three guardrail greps
   above.
3. **Swap the Radix import.** Generated files import from the unified `radix-ui`
   package (`import { Tooltip } from "radix-ui"`). Replace it with the
   individual `@radix-ui/react-*` package this repo already lists in
   `dependencies`, so there is one Radix style and the import stays
   externalised out of the bundle. If the needed `@radix-ui/react-*` package is
   not in `dependencies` yet, add it there (not the unified package).
4. **Move the `cva` variant map into a sibling `*-variants.ts`** — the generator
   puts it inline in the component file. `foo.tsx` + `foo-variants.ts`,
   following [`button-variants.ts`](../src/components/button-variants.ts). This
   is the standing repo rule (rationale in DESIGN_SYSTEM.md §4), not a
   generation detail — it just always needs doing after a generate.
5. **Add a story, an MDX page where the component needs prose, and a test**
   where behaviour is non-trivial: `foo.stories.tsx` next to the component
   (Storybook *is* the documentation — autodocs props table, a11y addon), plus
   `foo.test.tsx` for behaviour. Meet the accessibility bar in
   DESIGN_SYSTEM.md §5.
6. **Both-theme visual QA.** Switch the Storybook theme toolbar to light **and**
   dark and look at the component in each — including hover, active, focus and
   disabled. This is a required pass, not code review (DESIGN_SYSTEM.md §3);
   missing interaction states are the most common theme bug. There is no
   automated visual-regression gate behind it (DESIGN_SYSTEM.md §4), so this
   pass is the only check on rendering. New variants also need owner review.

## Button

```tsx
import { Button } from "@ki4jlu/design-system";
import { Menu } from "lucide-react";

<Button onClick={save}>Speichern</Button>                 // primary
<Button variant="secondary">Abbrechen</Button>
<Button variant="outline" size="sm">Filter</Button>
<Button variant="ghost" size="icon" aria-label="Menü"><Menu size={20} /></Button>  // icons: Foundations/Icons
// Delete in a footer / toolbar:
<Button variant="ghost-destructive">Löschen</Button>

// Render a router Link with button styling:
<Button asChild variant="outline">
  <Link to="/widgets/1">Öffnen</Link>
</Button>
```
- Variants: `default` (primary) · `secondary` · `outline` · `ghost` · `primary-outline` ·
  `destructive` · `destructive-outline` · `ghost-destructive` · `link`.
- Sizes: `default` · `sm` · `lg` · `field` (matches a framed field in the same row) · `icon`.
- Icon-only buttons **must** have an `aria-label`.
- To style variants elsewhere, import `buttonVariants` from
  `@ki4jlu/design-system-variants` (not from `button.tsx`).

### Growing on hover — only a colour dot (proposed)

Moved to the rule record [ACT-02](../rules/ACT-02.md) (proposed, not accepted yet).

### Delete and remove actions

Moved to the rule record [ACT-01](../rules/ACT-01.md).

## Card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@ki4jlu/design-system";

<Card>
  <CardHeader>
    <CardTitle>Titel</CardTitle>
    <CardDescription>Untertitel</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
  <CardFooter>…</CardFooter>
</Card>
```
`Card` has **no padding** by default — use the sub-parts (each `p-6`) or add
`className="p-6"`. It defaults to `rounded-xl`; override with `className="rounded-2xl"`.

## Forms (Input + Label + Form field primitives)

```tsx
import { Input } from "@ki4jlu/design-system";
import { FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@ki4jlu/design-system";

<FormItem error={errors.email}>
  <FormLabel>E-Mail</FormLabel>
  <FormControl>
    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
  </FormControl>
  <FormDescription>Wir teilen sie nicht.</FormDescription>
  <FormMessage />           {/* renders errors.email when set */}
</FormItem>
```
- `FormItem` generates the id and lays out the field (`flex flex-col gap-1`).
- `FormLabel` binds `htmlFor` automatically; `FormControl` injects `id`,
  `aria-invalid`, and `aria-describedby` onto its single child control.
- Pass the current error string to `FormItem error=` — it drives `aria-invalid`,
  the label/error color, and `FormMessage`.
- This is intentionally **not** react-hook-form. If a form needs schema
  validation, adopt RHF + zod behind these same call sites.
- A standalone label (no field wrapper) → `<Label htmlFor="…">`.

## Dialog

```tsx
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@ki4jlu/design-system";

<Dialog>
  <DialogTrigger asChild><Button>Öffnen</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Titel</DialogTitle>
      <DialogDescription>Beschreibung</DialogDescription>
    </DialogHeader>
    …
    <DialogFooter>
      <Button variant="secondary">Abbrechen</Button>
      <Button>Bestätigen</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```
- Every dialog has a `DialogTitle`, and is never hand-rolled: [DLG-03](../rules/DLG-03.md).
- Actions go in the `DialogFooter`: [DLG-01](../rules/DLG-01.md) (proposed).
- The header holds eyebrow, title and description only: [DLG-02](../rules/DLG-02.md) (proposed).

## Back navigation

Moved to the rule record [NAV-01](../rules/NAV-01.md).

## Tooltip

```tsx
import { Tooltip, TooltipTrigger, TooltipContent } from "@ki4jlu/design-system";

<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="ghost" size="icon" aria-label="Aktualisieren"><RefreshCw aria-hidden /></Button>
  </TooltipTrigger>
  <TooltipContent>Daten neu laden</TooltipContent>
</Tooltip>
```
Replaces `title=` attributes and hand-rolled hover hints — `title` is invisible
to keyboard and touch users. No app-level setup: each `Tooltip` mounts its own
provider. The trigger keeps its accessible name (`aria-label`); the tooltip only
*describes* it. Never put essential content or actions in a tooltip (touch can't
reach it), never interactive elements (use `Popover`), and drop any leftover
`title=` on the same control. Disabled triggers need a focusable wrapper —
see the „DisabledTrigger" story.

## Table

```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@ki4jlu/design-system";

<Table containerClassName="max-h-72">        {/* height = vertical scrolling */}
  <TableCaption>Zugriffsschlüssel</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead className="text-right whitespace-nowrap">Erstellt</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Ingest-Pipeline</TableCell>
      <TableCell className="text-right whitespace-nowrap">01.02.2026</TableCell>
    </TableRow>
  </TableBody>
</Table>
```
Replaces hand-styled `<table style={{…}}>` blocks and the markdown-table
overrides in the apps. **The scroll container belongs to `Table`** — never add
another `overflow-x-auto` at the call site; `containerClassName` is the only
handle on it. `TableHead` defaults to `scope="col"` (that is what makes it a
column header); `TableCaption` is the table's accessible name and must be the
first child of `<table>`. Cells wrap by default — put `whitespace-nowrap` on
the individual cells that must not (dates, amounts, actions). Empty state is
one row with `colSpan` across all columns, header kept. `Table` is the table,
`TableLayout` is the page around it; the normal case is `Table` as
`TableLayout`'s children.

## Tabs

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@ki4jlu/design-system";

<Tabs defaultValue="einzeln">                 {/* or value + onValueChange */}
  <TabsList aria-label="Freigabe">
    <TabsTrigger value="einzeln">Einzeln</TabsTrigger>
    <TabsTrigger value="link">Einladungslink</TabsTrigger>
  </TabsList>
  <TabsContent value="einzeln">…</TabsContent>
  <TabsContent value="link">…</TabsContent>
</Tabs>
```
Replaces hand-rolled tab strips — rows of `<button>` carrying `role="tab"`
without a `tabpanel`, or panel switches that never announce themselves as tabs.
**Choose by one question: does the strip name a region of content?** Yes → `Tabs`
(one `TabsContent` per trigger; the panel's accessible name is its tab). No, it
only sets a *value* and what changes is data in a region the strip does not name
(a filtered list, a chart range) → `SegmentedControl`. Switching which view the
viewport shows → `BottomTabBar` (`aria-current="page"`). A `role="tab"` without a
panel is wrong either way. `value` lands in the generated ids — use a slug, not
the label. Inactive panels are **unmounted**, so panel-local state (a half-typed
form) must live at the call site. Arrow keys select as they move; use
`activationMode="manual"` when a panel costs a request. `orientation="vertical"`
turns the strip and swaps the arrow keys.

## Toast

```tsx
import { Toaster, toast } from "@ki4jlu/design-system";

<>
  <App />
  <Toaster />                               {/* exactly one, at the app root */}
</>

toast.success("Gespeichert");               // anywhere, no provider or hook
toast.error("Speichern fehlgeschlagen", { description: "Der Dienst antwortet nicht." });
```
The shadcn `sonner` component, normalised: Sonner owns the queue, the timers,
the pile and the motion. **Mount one `Toaster`**; without it `toast()` shows
nothing. `toast` · `toast.success` · `info` · `warning` · `error` pick the
surface and icon (the `Alert` tones) and stamp the creation time in the title
row. Pass an `id` to update a toast in place instead of stacking a second one
(how an app de-duplicates). The toast **doesn't steal focus**; hovering or
focusing the pile opens it and pauses every timer, and every typed toast but
`loading` has a close button — that is the answer to WCAG 2.2.1, together with
`duration: Infinity`. A toast with an `action` gets `duration: Infinity` — an
action that clears itself away after four seconds is unusable. Announcements
are polite (Sonner's region), errors too. Nothing essential only in a toast — it
disappears and can't be found afterwards. A shell card that piles with the
toasts (`AppShell` `status` at `top-end`) shows its creation time the same way:
`<AlertTitle time={raisedAt}>`.

**A file refused on upload is a toast:** [FBK-01](../rules/FBK-01.md).

## Layout & Templates

Pages are **assembled, not laid out by hand**:

```tsx
import { AppShellLayout, DashboardLayout, Grid, Stack } from "@ki4jlu/design-system";

<AppShellLayout
  logo={<Brand />}
  nav={<NavItems />}
  sidebarFooter={<UserMenu />}
  // controlled column state + the narrow-screen tabs, both required since 0.30.0
  leftOpen={leftOpen}
  onLeftOpenChange={setLeftOpen}
  mobileTabs={[{ id: "nav", icon: <Menu />, label: "Bereiche", pane: "left" },
               { id: "page", icon: <Home />, label: "Seite", pane: "main" }]}
  activeMobileTab={tab}
  onMobileTabChange={setTab}
  mobileTabBarLabel="Bereich wechseln"
>
  <DashboardLayout title="Statistiken" actions={<RangeSwitch />} stats={<KpiCards />}>
    <Grid cols={2}>…</Grid>
  </DashboardLayout>
</AppShellLayout>
```

- **Use the templates**: [LAY-01](../rules/LAY-01.md).
- **Three-pane screens** (side pane | content | side pane, one area at a
  time on narrow screens) are `AppShellLayout` with a `rightPanel`: pass each
  column's open state and width and the current mobile tab in as controlled
  props — never a breakpoint check or a pane frame of your own. Hiding the
  right column goes through `showRight`, never through its collapse state.
  (`WorkspaceLayout`, the standalone wrapper for this case, was removed in
  KI-846.)
- **The shell's nav column is `AppShellLayout`'s `leftOpen` /
  `onLeftOpenChange` (0.30.0), and the state lives in the app.** Hold it where
  the app already holds user preferences (context, URL, `localStorage`) and
  pass it down; there is no `defaultOpen`, and a second source of truth is the
  bug those props prevent. `leftOpen` is the **inverse** of the `collapsed`
  prop it replaced — `collapsed={true}` is `leftOpen={false}`; a mechanical
  rename inverts the UI silently. Collapsed is the 60px rail, not an icon
  column: pass `collapsedPreview` on the panel if you want icons in it. Do
  **not** put your own minimise button into `logo` — the column renders its
  own toggle in the header row, on the edge facing the content, with the
  `aria-expanded`/`aria-controls` wiring already done. Below `md` the page
  stays on screen and the columns open over it — the navigation as a drawer,
  the right panel as a `BottomSheet`. The props `mobileTabs`,
  `activeMobileTab` and `onMobileTabChange` name what is open there, and the
  call site still writes no breakpoint check: which id shows which area is
  data. There is no tab bar.
  A second column on the right is `rightPanel` (an `AppShellPanel`). The frame
  underneath, `AppShell`, is internal since 0.93.0 — there is no other way to
  this frame than `AppShellLayout`; do not compose `SidePanel`s by hand to get
  any of this. Every nav row that should collapse
  into the rail needs a `label` on its `NavItem`. (The legacy standalone
  `Sidebar` was removed in KI-846; there is no nav column outside the
  shell any more.)
- **`AppShellLayout` brings the chrome; every other app-page template is its
  child** (`AuthLayout` excepted). The rule, and why it is not about size:
  [DESIGN_SYSTEM.md §4 → „Page templates"](./DESIGN_SYSTEM.md#page-templates-srctemplates).
- **Overview pages of grouped card collections** are `SectionedGridLayout`:
  pass `sections` (each with `isOpen`/`onOpenChange` as controlled props) and
  hang the template into `AppShellLayout` as `children`. Per section the body
  is exactly one of `items` (+ optional `createCell` as the first grid cell),
  `emptyState`, or a free-form `body` — the app decides which, the template
  never derives „empty" from `items`. No hand-rolled accordion, no
  `defaultOpen`, no breakpoint ladder: `Grid cols` already collapses.
- **Spacing through primitives**: gaps/rhythm via `Stack`/`Grid` `gap`
  (`sm|md|lg|gutter` = spacing tokens), page margins via `Container` — no
  ad-hoc `gap-[13px]` or hand-rolled breakpoint ladders; `Grid cols` already
  collapses responsively.
- **The page width is a `Container` `size`**: [LAY-02](../rules/LAY-02.md).
- **Who renders the page heading**: [PAG-02](../rules/PAG-02.md).
- Templates carry **no business logic**: routing lives in the injected
  `NavItem`s, form state in the app, chat state in the widget.
- Storybook group `Templates/` documents each template's slots, responsive
  behavior, and do's/don'ts.

## Page header and toolbar — a standing rule

Moved to the rule record [PAG-01](../rules/PAG-01.md).

## Page headings: who owns them

Moved to the rule record [PAG-02](../rules/PAG-02.md).

### Margins: a DS component never leans on the consumer's reset

Moved to the rule record [CMP-06](../rules/CMP-06.md).

## Theming

- The active theme is on `<html data-theme="light|dark">`, set by
  [`ThemeProvider`](../src/theme/ThemeContext.tsx) and a no-flash script in
  `index.html`. Users switch it in the settings window (next point); the
  standalone `ThemeToggle` was removed in KI-846.
- Contrast and accent colour sit beside it on `<html data-contrast
  data-accent>`, held by `AppearanceProvider` (there is one Style; the
  rounded / pill switch is gone). A settings window offers all three with [`AppearanceSettings`](../src/components/appearance-settings.tsx)
  inside a `SettingsDialog` section — never rebuild those rows in the app.
- Because tokens carry the theme, **components need no theme awareness** — style
  with tokens and both themes work. Verify new screens in **both** themes.
- Read the current theme with `useTheme()` only when logic truly depends on it
  (e.g. a third-party embed that needs an explicit color) — not for styling.

## Accessibility checklist (every interactive UI)

- Icon-only controls have `aria-label`.
- Inputs have a real label (via `FormLabel`/`Label`), and errors are linked
  (`FormItem error=` → `aria-describedby`/`aria-invalid`).
- Visible focus (shared components ship `focus-visible:ring-focus-ring`).
- Dialogs/menus: keyboard operable, Escape closes, focus is trapped/restored.
- Contrast passes in both themes.
