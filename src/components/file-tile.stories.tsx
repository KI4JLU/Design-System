import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Button } from "./button";
import { FileTile } from "./file-tile";
import { Grid } from "./grid";
import { SelectionActionBar } from "./selection-action-bar";

const meta = {
  title: "Components/Data Display/FileTile",
  component: FileTile,
  args: { title: "Dienstvereinbarung_Telearbeit_2025.pdf", meta: "Verwaltung · gestern", badge: "PDF" },
} satisfies Meta<typeof FileTile>;

export default meta;
type Story = StoryObj<typeof meta>;

const dots = (colors: string[]) => (
  <span aria-hidden="true" className="inline-flex">
    {colors.map((c, i) => (
      <i key={c} className={`block size-2.5 rounded-full ring-2 ring-surface-container-lowest ${i ? "-ms-[3px]" : ""}`} style={{ background: c }} />
    ))}
  </span>
);

const IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="192"><rect width="160" height="192" fill="#e8eef6"/><rect x="16" y="20" width="110" height="10" fill="#9fb3c8"/><rect x="16" y="40" width="128" height="6" fill="#c3d0dd"/><rect x="16" y="52" width="120" height="6" fill="#c3d0dd"/><rect x="16" y="64" width="96" height="6" fill="#c3d0dd"/></svg>');

export const Playground: Story = { args: { imageUrl: IMG, marks: dots(["#3897e8"]) } };

/** The „Raster" of the Dateien view: picture, text, badge only, loading — and the selection bar. */
export const Raster: Story = {
  render: () => {
    const [sel, setSel] = React.useState<Set<string>>(new Set());
    const toggle = (id: string, on: boolean) =>
      setSel((s) => {
        const n = new Set(s);
        if (on) n.add(id);
        else n.delete(id);
        return n;
      });
    const tiles = [
      { id: "1", title: "SystemC3-0555-0831.pdf", badge: "PDF", imageUrl: IMG, meta: "Secanda-Intrakey · vor 2 Stunden", marks: dots(["#3897e8"]) },
      { id: "2", title: "Ablauf Dienstreiseantrag", badge: "TXT", text: "Ablauf Dienstreiseantrag\n\n1. Antrag im Portal stellen.\n2. Genehmigung durch die Leitung.\n3. Reise antreten und Belege sammeln.\n4. Abrechnung binnen sechs Monaten.", meta: "Verwaltung · gestern", marks: dots(["#003366"]) },
      { id: "3", title: "Urlaubsantrag_Vorlage.xlsx", badge: "XLSX", meta: "2 Themen · vor 2 Wochen", marks: dots(["#003366", "#15b99c"]) },
      { id: "4", title: "API-Service.pdf", badge: "PDF", loading: true, meta: "Kein Thema · vor 5 Stunden" },
    ];
    return (
      <div className="flex max-w-3xl flex-col gap-4">
        <Grid cols="tiles" gap="md">
          {tiles.map((t) => (
            <FileTile
              key={t.id}
              {...t}
              onOpen={() => {}}
              selectable
              selectLabel="Auswählen:"
              selected={sel.has(t.id)}
              selectionMode={sel.size > 0}
              onSelectedChange={(on) => toggle(t.id, on)}
            />
          ))}
        </Grid>
        <SelectionActionBar
          count={sel.size}
          countLabel={`${sel.size} ausgewählt`}
          aria-label="Ausgewählte Dateien"
          emptyLabel="Keine Auswahl"
          onClear={() => setSel(new Set())}
          clearLabel="Auswahl aufheben"
        >
          <Button size="sm" variant="ghost">Zu Thema hinzufügen</Button>
          <Button size="sm" variant="ghost">Löschen</Button>
        </SelectionActionBar>
      </div>
    );
  },
};
