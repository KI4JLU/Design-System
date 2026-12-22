import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MessageSquare, Pencil, Plus, Trash2 } from "lucide-react";
import { SidebarCard, SidebarSelectionBar } from "./sidebar-card";
import { SidebarRail, SidebarRailItem } from "./sidebar-rail";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { expect, userEvent, waitFor } from "storybook/test";
import { resolvedStyle } from "../test/fixtures/combobox-panel";

const meta = {
  title: "Components/Navigation/SidebarCard",
  component: SidebarCard,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SidebarCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const actions = [
  { label: "Umbenennen", icon: <Pencil aria-hidden="true" className="size-4" />, onSelect: () => {} },
  { label: "Löschen", icon: <Trash2 aria-hidden="true" className="size-4" />, destructive: true, separatorBefore: true, onSelect: () => {} },
];

/**
 * Chats and sources side by side, in the one Style every row has.
 */
function Panels() {
  const [selected, setSelected] = useState<Record<string, boolean>>({ a: true, b: false });
  const [selecting, setSelecting] = useState(false);
  return (
    <div className="flex gap-8">
      <div className="flex w-80 flex-col gap-2">
        {selecting && (
          <SidebarSelectionBar aria-label="Auswahl" countLabel="1 ausgewählt" onCancel={() => setSelecting(false)}>
            <Button variant="ghost-destructive" size="icon" aria-label="Löschen"><Trash2 aria-hidden="true" className="size-4" /></Button>
          </SidebarSelectionBar>
        )}
        <ul className="flex flex-col gap-2">
          <SidebarCard title="🧪 Chemische Formelextraktion" icon="🧪" onOpen={() => {}} active actions={actions} actionsLabel="Aktionen für"
            selectable={selecting} selectionMode={selecting} selectionTone="destructive" selected onSelectedChange={() => {}} />
          <SidebarCard title="Projektstatusbericht" icon={<MessageSquare />} onOpen={() => {}}
            actions={[...actions, { label: "Auswählen", onSelect: () => setSelecting(true) }]} actionsLabel="Aktionen für"
            selectable={selecting} selectionMode={selecting} selectionTone="destructive" onSelectedChange={() => {}} />
        </ul>
      </div>
      <ul className="flex w-80 flex-col gap-3">
        <SidebarCard title="1.2_AI_Fluency_Summary_One-Pager.pdf" iconText="PDF" onOpen={() => {}} actions={actions}
          selectable selected={selected.a} onSelectedChange={(v) => setSelected((s) => ({ ...s, a: v }))} />
        <SidebarCard title="Haushalt 2027.xlsx" iconText="XLSX" onOpen={() => {}} actions={actions}
          meta={<div className="text-xs text-on-surface-variant">Wartet auf Verarbeitung</div>}
          selectable selected={selected.b} onSelectedChange={(v) => setSelected((s) => ({ ...s, b: v }))} />
      </ul>
      <div className="flex w-[60px] flex-col items-center gap-2 border-l border-outline-variant pt-2">
        <SidebarRailItem variant="action" aria-label="Neuer Chat"><Plus /></SidebarRailItem>
        <SidebarRail>
          <li><SidebarRailItem aria-label="Chemie" active>🧪</SidebarRailItem></li>
          <li><SidebarRailItem aria-label="Projekt"><MessageSquare /></SidebarRailItem></li>
          <li><SidebarRailItem aria-label="a.pdf" iconText="PDF" /></li>
          <li><SidebarRailItem aria-label="b.xlsx" iconText="XLSX" muted /></li>
        </SidebarRail>
      </div>
    </div>
  );
}

export const SidePanels: Story = {
  args: { title: "", onOpen: () => {} },
  render: () => <Panels />,
};

/**
 * Delete selection: `selectionTone="destructive"` — what is ticked for removal
 * reads in the error colour (card border and fill, checkbox), next to a
 * `ghost-destructive` remove action in the bar. Unticked cards look as usual.
 */
export const DeleteSelection: Story = {
  args: { title: "" },
  render: () => (
    <div className="flex w-80 flex-col gap-2">
      <SidebarSelectionBar aria-label="Entfernen" countLabel="1 ausgewählt" onCancel={() => {}}>
        <Button variant="ghost-destructive" size="icon" aria-label="Ausgewählte entfernen"><Trash2 aria-hidden="true" className="size-4" /></Button>
      </SidebarSelectionBar>
      <ul className="flex flex-col gap-2">
        <SidebarCard title="Haushalt 2027.xlsx" iconText="XLSX" onOpen={() => {}} selectable selectionMode
          selectionTone="destructive" selected onSelectedChange={() => {}} selectLabel="Auswählen" />
        <SidebarCard title="Protokoll.docx" iconText="DOCX" onOpen={() => {}} selectable selectionMode
          selectionTone="destructive" selected={false} onSelectedChange={() => {}} selectLabel="Auswählen" />
      </ul>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [ticked, unticked] = canvasElement.querySelectorAll("[data-slot=sidebar-card]");
    // Oracle: the error token itself, read off the remove button that uses it.
    const error = getComputedStyle(canvas.getByRole("button", { name: "Ausgewählte entfernen" })).color;
    // The ticked row is tinted (error at 10 %), the unticked one is not.
    await expect(getComputedStyle(ticked).backgroundColor).toBe(
      resolvedStyle(canvasElement, "backgroundColor", "color-mix(in oklab, var(--color-error) 10%, transparent)"),
    );
    await expect(getComputedStyle(canvas.getByRole("checkbox", { name: "Auswählen Haushalt 2027.xlsx" })).backgroundColor).toBe(error);
    await expect(getComputedStyle(unticked).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  },
};

/**
 * Muted: sources left out of the chat. Tile, title and meta are greyed out
 * like a muted rail entry; the menu stays at full strength because the source
 * still works — open, download, delete. Not a disabled state.
 */
/**
 * The state of a row's own work replaces its icon: an answer being written
 * (a pulsing dot in the text colour), a question waiting
 * for the user (question mark), a failed answer (alert mark), a finished
 * answer not read yet (a dot in the accent colour), text left unsent in the
 * composer (a pencil in the caution orange). The icon only shows on a row with
 * nothing to report; the trailing indicator stays.
 */
export const WorkStatus: Story = {
  args: { title: "" },
  render: () => (
    <div className="flex gap-8">
      <ul className="flex w-80 flex-col gap-2">
        <SidebarCard title="Prüfungsordnung Medizin" icon={<MessageSquare />} onOpen={() => {}} status="running" statusLabel="Antwort wird erstellt"
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Quelle in die Bibliothek?" icon={<MessageSquare />} onOpen={() => {}} status="attention" statusLabel="Wartet auf deine Antwort"
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Haushaltsplan 2027" icon={<MessageSquare />} onOpen={() => {}} status="failed" statusLabel="Antwort fehlgeschlagen"
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Projektstatusbericht" icon={<MessageSquare />} onOpen={() => {}} status="unread" statusLabel="Neue Antwort"
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Gliederung Hausarbeit" icon={<MessageSquare />} onOpen={() => {}} status="draft" statusLabel="Entwurf nicht gesendet"
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="🧪 Chemische Formelextraktion" icon="🧪" onOpen={() => {}}
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Aktiver Chat" icon={<MessageSquare />} onOpen={() => {}} active status="running" statusLabel="Antwort wird erstellt"
          indicator={<Plus aria-hidden="true" />} actions={actions} actionsLabel="Aktionen für" />
      </ul>
      <div className="flex w-[60px] flex-col items-center gap-2 border-l border-outline-variant pt-2">
        <SidebarRail>
          <li><SidebarRailItem aria-label="Prüfungsordnung Medizin, Antwort wird erstellt" status="running"><MessageSquare /></SidebarRailItem></li>
          <li><SidebarRailItem aria-label="Quelle in die Bibliothek?, wartet auf deine Antwort" status="attention"><MessageSquare /></SidebarRailItem></li>
          <li><SidebarRailItem aria-label="Haushaltsplan 2027, Antwort fehlgeschlagen" status="failed"><MessageSquare /></SidebarRailItem></li>
          <li><SidebarRailItem aria-label="Projektstatusbericht, neue Antwort" status="unread"><MessageSquare /></SidebarRailItem></li>
          <li><SidebarRailItem aria-label="Gliederung Hausarbeit, Entwurf nicht gesendet" status="draft"><MessageSquare /></SidebarRailItem></li>
          <li><SidebarRailItem aria-label="Chemische Formelextraktion">🧪</SidebarRailItem></li>
        </SidebarRail>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const slots = canvasElement.querySelectorAll("[data-slot=sidebar-card-icon]");
    for (const [i, status] of ["running", "attention", "failed", "unread", "draft"].entries()) {
      await expect(slots[i]).toHaveAttribute("data-status", status);
    }
    await expect(slots[5]).not.toHaveAttribute("data-status");
    // Each row keeps its trailing indicator: the state lives on the left.
    await expect(canvasElement.querySelectorAll("[data-slot=sidebar-card-indicator]")).toHaveLength(7);
  },
};

export const Muted: Story = {
  args: { title: "" },
  render: () => (
    <div className="flex gap-8">
      <ul className="flex w-80 flex-col gap-3">
        <SidebarCard title="Studienordnung 2026.pdf" iconText="PDF" onOpen={() => {}} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Haushalt 2027.xlsx" iconText="XLSX" onOpen={() => {}} muted actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="Protokoll.docx" iconText="DOCX" onOpen={() => {}} muted
          meta={<span className="text-xs text-on-surface-variant">Wartet auf Verarbeitung</span>} actions={actions} actionsLabel="Aktionen für" />
      </ul>
      <div className="flex w-[60px] flex-col items-center gap-2 border-l border-outline-variant pt-2">
        <SidebarRail>
          <li><SidebarRailItem aria-label="Studienordnung 2026.pdf" iconText="PDF" /></li>
          <li><SidebarRailItem aria-label="Haushalt 2027.xlsx" iconText="XLSX" muted /></li>
          <li><SidebarRailItem aria-label="Protokoll.docx" iconText="DOCX" muted /></li>
        </SidebarRail>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const muted = canvasElement.querySelectorAll("[data-slot=sidebar-card][data-muted]");
    await expect(muted).toHaveLength(2);
    // The menu of a muted card is at full strength once it shows (keyboard
    // focus inside the row reveals it, as hover does).
    const trigger = muted[0].querySelector("button[aria-label^='Aktionen für']") as HTMLElement;
    trigger.focus();
    await waitFor(() => expect(getComputedStyle(trigger).opacity).toBe("1"));
  },
};

/**
 * Not openable: a source the user may see but not open (no download right).
 * The card has no `onOpen` — its title is plain text, the card shows no
 * pointer cursor or hover fill, and checkbox and menu work as usual. The rail
 * entry is `interactive={false}`: a named image, not a button, still showing
 * its full name in a Tooltip on hover.
 */
export const NotOpenable: Story = {
  args: { title: "" },
  render: () => (
    <div className="flex gap-8">
      <ul className="flex w-80 flex-col gap-3">
        <SidebarCard title="Haushalt 2027.xlsx" iconText="XLSX" titleTestId="static-title"
          selectable selectLabel="Auswählen" onSelectedChange={() => {}} actions={actions} actionsLabel="Aktionen für" />
        <SidebarCard title="1.2_AI_Fluency_Summary_One-Pager.pdf" iconText="PDF" onOpen={() => {}} />
      </ul>
      <div className="flex w-[60px] flex-col items-center gap-2 border-l border-outline-variant pt-2">
        <SidebarRail>
          <li>
            <Tooltip>
              <TooltipTrigger asChild>
                <SidebarRailItem aria-label="Haushalt 2027.xlsx" iconText="XLSX" interactive={false} />
              </TooltipTrigger>
              <TooltipContent side="right">Haushalt 2027.xlsx</TooltipContent>
            </Tooltip>
          </li>
          <li><SidebarRailItem aria-label="b.xlsx" iconText="XLSX" interactive={false} muted /></li>
          <li><SidebarRailItem aria-label="a.pdf" iconText="PDF" /></li>
        </SidebarRail>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByTestId("static-title");
    await expect(title.tagName).toBe("SPAN");
    await expect(canvas.queryByRole("button", { name: "Haushalt 2027.xlsx" })).toBeNull();
    const card = title.closest("li") as HTMLElement;
    await expect(getComputedStyle(card).cursor).toBe("default");

    const rail = canvas.getByRole("img", { name: "Haushalt 2027.xlsx" });
    await expect(rail.tabIndex).toBe(-1);
    await expect(getComputedStyle(rail).cursor).not.toBe("pointer");

    // Tab order: the static card's checkbox and menu, the openable card's
    // title, the openable rail entry — never a static title or tile.
    await userEvent.tab();
    await expect(canvas.getByRole("checkbox", { name: "Auswählen Haushalt 2027.xlsx" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Aktionen für Haushalt 2027.xlsx" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "1.2_AI_Fluency_Summary_One-Pager.pdf" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "a.pdf" })).toHaveFocus();
  },
};

/**
 * The ⋯ menu reserves no space: if nothing else is at the end of the row, the
 * title runs to the edge, and on hover, focus or with the menu open the
 * trigger sits as an opaque chip over the end of the title. Next to a
 * checkbox or an `extra` it stays in the column.
 */
export const MenuOverTitle: Story = {
  args: { title: "" },
  render: () => (
    <ul className="flex w-64 flex-col gap-px">
      <SidebarCard
        title="Fasse die wichtigsten Punkte aus allen hochgeladenen Quellen zusammen"
        icon={<MessageSquare />}
        onOpen={() => {}}
        actions={actions}
        actionsLabel="Aktionen für"
      />
      <SidebarCard
        title="Fasse die wichtigsten Punkte aus allen hochgeladenen Quellen zusammen"
        icon={<MessageSquare />}
        onOpen={() => {}}
      />
    </ul>
  ),
  play: async ({ canvas }) => {
    const [withMenu, plain] = canvas.getAllByRole("listitem");
    const titleOf = (row: HTMLElement) =>
      (row.querySelector("button:not([aria-haspopup])") as HTMLElement).getBoundingClientRect();
    const trigger = canvas.getByRole("button", { name: /^Aktionen für/ });
    // The title is as wide as in a row without a menu: nothing is reserved.
    await expect(titleOf(withMenu).width).toBeCloseTo(titleOf(plain).width, 0);
    // The trigger lies over the title's end, in the row's trailing place.
    const box = trigger.getBoundingClientRect();
    const row = withMenu.getBoundingClientRect();
    await expect(box.right).toBeCloseTo(row.right - 4, 0);
    await expect(box.left).toBeLessThan(titleOf(withMenu).right);
    await expect((box.top + box.bottom) / 2).toBeCloseTo((row.top + row.bottom) / 2, 0);
    // At rest: the trigger hidden, the title only with the end fade every
    // long title has (24px), not the one under the menu.
    const titleEl = withMenu.querySelector("[data-slot=sidebar-card-title-text]") as HTMLElement;
    const transparent = "rgba(0, 0, 0, 0)";
    await expect(getComputedStyle(trigger).opacity).toBe("0");
    await expect(getComputedStyle(titleEl).maskImage).toContain("100% - 24px");
    // While the row has focus: the trigger shows without a fill of its own,
    // and the title fades out under it.
    trigger.focus();
    await waitFor(() => expect(getComputedStyle(trigger).opacity).toBe("1"));
    await expect(getComputedStyle(titleEl).maskImage).toContain("100% - 60px");
    // …without a fill: that comes only with the pointer on the trigger itself
    // (`:hover`, which a simulated pointer cannot set — not asserted here).
    await expect(getComputedStyle(trigger).backgroundColor).toBe(transparent);
    // A row without a menu never fades its title under one.
    const plainTitle = plain.querySelector("button") as HTMLElement;
    plainTitle.focus();
    const plainText = plainTitle.querySelector("[data-slot=sidebar-card-title-text]") as HTMLElement;
    await expect(getComputedStyle(plainText).maskImage).not.toContain("100% - 60px");
  },
};

/**
 * A plain list of documents, as Claude's chat list: no icon (no slot either, the titles start at the
 * row's inset) and the open row grey with its title as it is (`activeTone="neutral"`).
 */
export const PlainList: Story = {
  args: { title: "" },
  render: () => (
    <ul className="flex w-72 flex-col gap-0.5">
      <SidebarCard title="huckfinn_01_twain_32kb" onOpen={() => {}} active activeTone="neutral" actions={actions} actionsLabel="Aktionen für" />
      <SidebarCard title="huckfinn_02_twain_32kb" onOpen={() => {}} activeTone="neutral" actions={actions} actionsLabel="Aktionen für" />
      <SidebarCard title="Sitzung_Fachbereichsrat" onOpen={() => {}} activeTone="neutral" actions={actions} actionsLabel="Aktionen für" />
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("[data-slot=sidebar-card-icon]")).toBeNull();
    const open = canvasElement.querySelector<HTMLElement>("[aria-current=true]");
    if (!open) throw new Error("no open row");
    await expect(getComputedStyle(open).fontWeight).toBe("400");
  },
};

/** Muted and normal rows of one list: the same size and letter spacing, only the colour differs. */
export const StateKeepsTypeDo: Story = {
  name: "Muted by colour only",
  tags: ["!dev", "!autodocs", "rule:CMP-08", "do"],
  args: { title: "" },
  render: () => (
    <ul className="flex w-80 flex-col gap-1">
      <SidebarCard title="Studienordnung 2026.pdf" iconText="PDF" onOpen={() => {}} />
      <SidebarCard title="Haushalt 2027.xlsx" iconText="XLSX" onOpen={() => {}} muted />
      <SidebarCard title="Protokoll.docx" iconText="DOCX" onOpen={() => {}} />
    </ul>
  ),
};

/** A muted row that also changes its type: it reads as a different kind of element. */
export const StateKeepsTypeDont: Story = {
  name: "Muted with its own size and spacing",
  tags: ["!dev", "!autodocs", "rule:CMP-08", "dont"],
  args: { title: "" },
  render: () => (
    <ul className="flex w-80 flex-col gap-1 pl-2.5">
      {[["Studienordnung 2026.pdf", false], ["Haushalt 2027.xlsx", true], ["Protokoll.docx", false]].map(([title, muted]) => (
        <li key={String(title)} className="flex min-h-9 items-center">
          <span className={muted ? "text-xs tracking-wide text-outline" : "text-sm text-on-surface"}>{title}</span>
        </li>
      ))}
    </ul>
  ),
};
