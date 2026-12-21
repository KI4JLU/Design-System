import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogEyebrow,
  DialogPager,
  DialogBody,
  DialogToolbar,
} from "./dialog";
import { Button } from "./button";
import { Badge } from "./badge";
import { IconTile } from "./icon-tile";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "./item";
import { Eye, Link2Off, Mail, Maximize2, Pencil, RefreshCw, Rss, TriangleAlert } from "lucide-react";
import { IconAction } from "./icon-action";
import { Input } from "./input";
import { Label } from "./label";
import { expect, waitFor, within } from "storybook/test";

/** A modal window over the page for a short, self-contained task: create, rename, confirm. */
const meta = {
  title: "Components/Overlays/Dialog",
  component: Dialog,
  // The parts' props, as tabs beside the component's on the docs page.
  subcomponents: { DialogContent, DialogFooter, DialogPager },
} satisfies Meta<typeof Dialog>;

export default meta;

/** A story that opens on load: on the docs page in a frame of its own, or its modal covers the page. */
const openOnLoad = { story: { inline: false, height: "720px" } };
type Story = StoryObj<typeof meta>;

/**
 * **A form in a dialog** — the most common dialog in JLURAG („Neues Thema",
 * „Umbenennen …"): title, one or two fields, Abbrechen and the primary action
 * in the footer.
 *
 * `play` (Chromium), oracles in brackets:
 * 1. the dialog is named by its title and described by its description
 *    [ARIA `dialog` name and description];
 * 2. focus starts in the first field, so the user can type at once [focus];
 * 3. Escape closes it and focus returns to the button that opened it [the
 *    dialog gone; focus].
 */
export const Form: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Neues Thema</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Neues Thema</DialogTitle>
          <DialogDescription>Gib deinem Thema einen Namen. Du kannst ihn später ändern.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-topic-name">Name</Label>
          <Input id="new-topic-name" placeholder="z. B. Prüfungsordnung" />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Abbrechen</Button>
          </DialogClose>
          <Button>Erstellen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const opener = canvas.getByRole("button", { name: "Neues Thema" });
    await userEvent.click(opener);
    const dialog = await body.findByRole("dialog", { name: "Neues Thema" });
    await expect(dialog).toHaveAccessibleDescription(
      "Gib deinem Thema einen Namen. Du kannst ihn später ändern.",
    );
    await waitFor(() => expect(within(dialog).getByRole("textbox", { name: "Name" })).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(opener).toHaveFocus();
  },
};

/** Radix provides the focus trap, Esc to close, scroll lock and ARIA for free. */
export const Confirm: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">Element löschen</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Element löschen?</DialogTitle>
          <DialogDescription>
            Diese Aktion kann nicht rückgängig gemacht werden.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Abbrechen</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive">Löschen</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/**
 * A status label on the line of the close button (`DialogEyebrow`) and two
 * equally wide actions (`DialogFooter layout="fill"`), e.g. accepting or
 * declining an invitation.
 */
export const EyebrowAndFillFooter: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Einladung öffnen</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogEyebrow>
          <Badge tone="primary"><Mail className="size-3.5" aria-hidden />Einladung</Badge>
        </DialogEyebrow>
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle className="pr-0 text-2xl">FAQ Test 3</DialogTitle>
          <DialogDescription>
            AI-Tests und Prüfverfahren für Studien- und Prüfungsordnungen.
          </DialogDescription>
        </DialogHeader>
        <Item variant="muted">
          <ItemMedia>
            <IconTile tone="tint" size="lg"><Eye /></IconTile>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Dein Zugang: Leser</ItemTitle>
            <ItemDescription>
              Du stellst Fragen an das Thema und liest die Antworten.
            </ItemDescription>
          </ItemContent>
        </Item>
        <DialogFooter layout="fill">
          <DialogClose asChild>
            <Button variant="outline">Ablehnen</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Beitreten</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/** A single action in `layout="fill"` takes the right half. */
export const FillFooterSingleAction: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Öffnen</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl" aria-describedby="revoked-text">
        <DialogEyebrow>
          <Badge tone="caution"><Link2Off className="size-3.5" aria-hidden />Link zurückgezogen</Badge>
        </DialogEyebrow>
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle className="pr-0 text-2xl">FAQ Test 3</DialogTitle>
        </DialogHeader>
        <Item variant="muted">
          <ItemMedia>
            <IconTile tone="caution" size="lg"><TriangleAlert /></IconTile>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Einladung nicht mehr gültig</ItemTitle>
            <ItemDescription id="revoked-text">Bitte die Verantwortlichen um einen neuen Link.</ItemDescription>
          </ItemContent>
        </Item>
        <DialogFooter layout="fill">
          <DialogClose asChild>
            <Button>Schließen</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/**
 * **`size`** names how wide the dialog may be: `md` (32rem, the default), `lg` (36rem) and `xl`
 * (42rem, a form with lists). Never set the width with a `max-w-*` class at the call site.
 */
export const WideForm: Story = {
  parameters: { docs: openOnLoad },
  render: () => (
    <Dialog defaultOpen>
      <DialogContent size="xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Glossar bearbeiten</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="glossary-name">Name</Label>
          <Input id="glossary-name" defaultValue="Fachbegriffe Chemie" />
        </div>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog", { name: "Glossar bearbeiten" });
    // 42rem, not the default 32rem.
    await expect(Math.round(dialog.getBoundingClientRect().width)).toBe(42 * 16);
  },
};

/**
 * **`scrollable`**: content taller than 90% of the viewport scrolls inside the dialog instead of
 * leaving the screen, and the content has one column that can shrink, so an unbreakable word (a
 * long name) does not widen the dialog.
 */
export const ScrollableForm: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" }, docs: openOnLoad },
  render: () => (
    <Dialog defaultOpen>
      <DialogContent scrollable size="lg" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Lange Liste</DialogTitle>
        </DialogHeader>
        <p className="m-0 truncate">Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichenverleihungsurkunde</p>
        {Array.from({ length: 24 }, (_, index) => (
          <div key={index} className="flex flex-col gap-1.5">
            <Label htmlFor={`field-${index}`}>Feld {index + 1}</Label>
            <Input id={`field-${index}`} />
          </div>
        ))}
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog", { name: "Lange Liste" });
    const box = dialog.getBoundingClientRect();
    // It stays inside the screen and scrolls, instead of growing past it.
    await expect(box.height).toBeLessThanOrEqual(window.innerHeight * 0.9 + 1);
    await expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
    // The long unbreakable word did not push the dialog wider than the viewport.
    await expect(box.width).toBeLessThanOrEqual(window.innerWidth);
  },
};

const RELEASES = [
  { version: "v26.12.1", title: "Neu: Dateien, Benachrichtigungen und öffentliche Themen" },
  { version: "v26.12.0", title: "Themen veröffentlichen" },
  { version: "v26.11.0", title: "Übersetzen mit Glossaren" },
];

/**
 * **`size="reading"`** — text to read (release notes): 48rem, a 2.5rem inset on every side,
 * the title in a page's headline type. Title, `DialogPager` and close button share the eyebrow's
 * line; header and footer stay in view (`scrollable="body"`) while the `DialogBody` scrolls and
 * fades at its edges.
 */
export const Reading: Story = {
  parameters: { docs: openOnLoad },
  render: function Render() {
    const [index, setIndex] = React.useState(0);
    const release = RELEASES[index];
    return (
      <Dialog defaultOpen>
        <DialogTrigger asChild>
          <Button variant="outline">Neuigkeiten</Button>
        </DialogTrigger>
        <DialogContent size="reading" scrollable="body">
          <DialogHeader className="text-left">
            <DialogEyebrow>
              <DialogTitle>Neuigkeiten</DialogTitle>
              <DialogPager
                position={`${RELEASES.length - index} von ${RELEASES.length}`}
                previousLabel="Vorherige Version"
                nextLabel="Nächste Version"
                onPrevious={index < RELEASES.length - 1 ? () => setIndex(index + 1) : undefined}
                onNext={index > 0 ? () => setIndex(index - 1) : undefined}
              />
            </DialogEyebrow>
            <DialogDescription>Was sich in JLU RAG geändert hat.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <p className="m-0 text-label-sm text-on-surface-variant">{release.version}</p>
            <h3 className="m-0 text-body-base font-semibold">{release.title}</h3>
            {Array.from({ length: 12 }, (_, i) => (
              <p key={i} className="text-body-base text-on-surface-variant">
                Ein Absatz der Versionshinweise, lang genug, dass der Text im Dialog scrollt und an den Rändern ausblendet.
              </p>
            ))}
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Schließen</Button>
            </DialogClose>
            <Button>Alle Neuigkeiten ansehen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Neuigkeiten" });
    await expect(body.getByRole("button", { name: "Nächste Version" })).toBeDisabled();
    body.getByRole("button", { name: "Vorherige Version" }).click();
    await waitFor(() => expect(within(dialog).getByText("2 von 3")).toBeInTheDocument());
  },
};

/**
 * A dialog that shows something — here a synced feed — has nothing to confirm
 * or cancel. What can be done with the feed goes in a `DialogToolbar` under
 * the header: the action at the start, facts in the middle, icon actions and
 * the window's own controls at the end, the last one under the close button.
 */
export const Toolbar: Story = {
  parameters: { docs: openOnLoad },
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant="outline">Quelle öffnen</Button>
      </DialogTrigger>
      <DialogContent size="xl">
        <DialogHeader className="text-left">
          <DialogTitle>Pressemitteilungen</DialogTitle>
          <DialogDescription>RSS-Feed · 3 Einträge · Aktiv</DialogDescription>
        </DialogHeader>
        <DialogToolbar
          actions={(
            <Button variant="ghost" size="sm">
              <RefreshCw aria-hidden="true" />
              Synchronisieren
            </Button>
          )}
          iconActions={(
            <>
              <IconAction label="Umbenennen"><Pencil aria-hidden="true" /></IconAction>
              <IconAction label="Vergrößern"><Maximize2 aria-hidden="true" /></IconAction>
            </>
          )}
        >
          <>Zuletzt <span className="text-on-surface">21.12., 09:26</span></>
          <>Nächste <span className="text-on-surface">22.12., 03:00</span></>
        </DialogToolbar>
        {["Neuer Sonderforschungsbereich", "Einschreibung verlängert", "Geänderte Öffnungszeiten"].map((title) => (
          <Item key={title} size="sm">
            <ItemMedia variant="icon"><Rss aria-hidden="true" /></ItemMedia>
            <ItemContent><ItemTitle>{title}</ItemTitle></ItemContent>
          </Item>
        ))}
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Pressemitteilungen" });
    const toolbar = dialog.querySelector<HTMLElement>("[data-slot=dialog-toolbar]")!;
    // Right after the header, across the dialog's full width.
    await expect(toolbar.previousElementSibling).toHaveTextContent("Pressemitteilungen");
    await expect(toolbar.getBoundingClientRect().width).toBeCloseTo(dialog.clientWidth, 0);
    // The last icon action ends on the close button's right edge.
    const last = within(toolbar).getByRole("button", { name: "Vergrößern" }).getBoundingClientRect();
    const close = within(dialog).getByRole("button", { name: "Schließen" }).getBoundingClientRect();
    await expect(last.right).toBeCloseTo(close.right, 0);
  },
};

/*
 * Do and don't for the rules DLG-01 and DLG-02. Tagged with the rule's ID, they show on the
 * rule's section of the `Rules` page and stay out of the sidebar and this component's docs.
 */
function MembersDialog({ header, footer }: { header: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <Dialog defaultOpen>
      {/* Stays on the page, so a closed example opens again. */}
      <DialogTrigger asChild>
        <Button variant="outline">Dialog öffnen</Button>
      </DialogTrigger>
      <DialogContent>
        {header}
        <Item variant="muted">
          <ItemContent>
            <ItemTitle>Anna Becker</ItemTitle>
            <ItemDescription>Bearbeiterin</ItemDescription>
          </ItemContent>
        </Item>
        {footer}
      </DialogContent>
    </Dialog>
  );
}

/** The actions in the footer, the primary one last. */
export const ActionsInFooterDo: Story = {
  name: "Actions in the footer",
  tags: ["!dev", "!autodocs", "rule:DLG-01", "do"],
  render: () => (
    <MembersDialog
      header={(
        <DialogHeader>
          <DialogTitle>Mitglieder</DialogTitle>
          <DialogDescription>Wer an diesem Thema mitarbeitet.</DialogDescription>
        </DialogHeader>
      )}
      footer={(
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Schließen</Button>
          </DialogClose>
          <Button>Hinzufügen</Button>
        </DialogFooter>
      )}
    />
  ),
};

/** Actions on what the dialog shows, in a `DialogToolbar` under the header. */
export const ActionsInToolbarDo: Story = {
  ...Toolbar,
  name: "Actions on what it shows in the toolbar",
  tags: ["!dev", "!autodocs", "rule:DLG-01", "do"],
};

/** The primary action beside the header, in a hand-built row (JustRAG's `MembersModal`). */
export const ActionsInFooterDont: Story = {
  name: "An action beside the title",
  tags: ["!dev", "!autodocs", "rule:DLG-01", "dont"],
  render: () => (
    <MembersDialog
      header={(
        <div className="flex items-start justify-between gap-4 pr-10">
          <DialogHeader>
            <DialogTitle>Mitglieder</DialogTitle>
            <DialogDescription>Wer an diesem Thema mitarbeitet.</DialogDescription>
          </DialogHeader>
          <Button size="sm">Hinzufügen</Button>
        </div>
      )}
    />
  ),
};

/** A status badge in the eyebrow, then the title and the description. */
export const HeaderContentDo: Story = {
  name: "Eyebrow, title, description",
  tags: ["!dev", "!autodocs", "rule:DLG-02", "do"],
  render: () => (
    <MembersDialog
      header={(
        <DialogHeader>
          <DialogEyebrow>
            <Badge tone="primary"><Mail className="size-3.5" aria-hidden />Einladung</Badge>
          </DialogEyebrow>
          <DialogTitle>Projekt „Tetris"</DialogTitle>
          <DialogDescription>Anna lädt dich als Mitglied ein.</DialogDescription>
        </DialogHeader>
      )}
      footer={(
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Ablehnen</Button>
          </DialogClose>
          <Button>Beitreten</Button>
        </DialogFooter>
      )}
    />
  ),
};

/** The badge beside the title and a search field in the header. */
export const HeaderContentDont: Story = {
  name: "Badge and field in the header",
  tags: ["!dev", "!autodocs", "rule:DLG-02", "dont"],
  render: () => (
    <MembersDialog
      header={(
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>Projekt „Tetris"</DialogTitle>
            <Badge tone="primary">Einladung</Badge>
          </div>
          <DialogDescription>Anna lädt dich als Mitglied ein.</DialogDescription>
          <Input aria-label="Mitglieder suchen" placeholder="Suchen" />
        </DialogHeader>
      )}
      footer={(
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Ablehnen</Button>
          </DialogClose>
          <Button>Beitreten</Button>
        </DialogFooter>
      )}
    />
  ),
};
