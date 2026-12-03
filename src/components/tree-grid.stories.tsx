import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown, Folder, MoreHorizontal } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/utils";
import {
  TreeGrid,
  TreeGridCell,
  TreeGridCellButton,
  TreeGridCollection,
  TreeGridHeaderCell,
  TreeGridHeaderCheckbox,
  TreeGridHeaderRow,
  TreeGridSortButton,
  TreeGridIndent,
  TreeGridRow,
  TreeGridRowCheckbox,
  TreeGridRowExpansionSpacer,
  TreeGridRowExpansionTrigger,
  TreeGridStatus,
  TreeGridTable,
  type TreeGridActions,
  type TreeGridStatusState,
} from "./tree-grid";
import { createTreeGridItems } from "./tree-grid-items";

/**
 * The file list of JustRAG's „Dateien" view (KI4JLU/Atlas#219): folders →
 * files → one row per linked Thema with the actions
 * „Erneut" / „Entfernen". Folders expand with the chevron; a file's Thema rows
 * fan out from its Themen chip (a bare expansion trigger). Thema rows show
 * data but can't be selected.
 */
const meta = {
  title: "Components/Lists & Filters/Tree Grid",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

interface Row {
  id: string;
  label: string;
  kind: "folder" | "file" | "link";
  badge?: string;
  domain?: string;
  updated?: string;
  size?: string;
  /** Thema colour (link rows) */
  color?: string;
  children?: Row[];
}

const T = {
  sec: { name: "Secanda-Intrakey", color: "#3897e8" },
  ki: { name: "KI-Strategie", color: "#facf37" },
  plone: { name: "Plone", color: "#15b99c" },
  verw: { name: "Verwaltung", color: "#003366" },
  faq: { name: "FAQ Test", color: "#b46ef7" },
} as const;

type TKey = keyof typeof T;

function links(fileId: string, keys: TKey[]): Row[] {
  return keys.map((k) => ({
    id: `${fileId}:${k}`,
    label: T[k].name,
    kind: "link",
    color: T[k].color,
  }));
}

const ITEMS: Row[] = [
  {
    id: "d-secanda",
    label: "Secanda",
    kind: "folder",
    updated: "vor 2 Stunden",
    size: "2 Dateien",
    children: [
      {
        id: "f1",
        label: "SystemC3-0555-0831.pdf",
        kind: "file",
        badge: "PDF",
        updated: "vor 2 Stunden",
        size: "4,6 MB",
        children: links("f1", ["sec"]),
      },
      {
        id: "f7",
        label: "Manteltarifvertrag TV-H 2024.pdf",
        kind: "file",
        badge: "PDF",
        updated: "vor 1 Woche",
        size: "2,2 MB",
        children: links("f7", ["sec", "verw"]),
      },
    ],
  },
  {
    id: "f4",
    label: "API-Service Entwicklung Selfservice.pdf",
    kind: "file",
    badge: "PDF",
    updated: "vor 5 Stunden",
    size: "1,8 MB",
    children: links("f4", ["ki", "plone", "faq"]),
  },
  {
    id: "f2",
    label: "Beschaffungsordnung der JLU",
    kind: "file",
    badge: "WEB",
    domain: "uni-giessen.de",
    updated: "vor 1 Minute",
    size: "—",
    children: links("f2", ["plone", "verw"]),
  },
  {
    id: "f3",
    label: "Dienstvereinbarung_Telearbeit_2025.pdf",
    kind: "file",
    badge: "PDF",
    updated: "vor 1 Stunde",
    size: "820 KB",
  },
  {
    id: "f10",
    label: "Ablauf Dienstreiseantrag",
    kind: "file",
    badge: "TXT",
    domain: "Text",
    updated: "gestern",
    size: "4 KB",
    children: links("f10", ["verw"]),
  },
  {
    id: "f8",
    label: "Urlaubsantrag_Vorlage.xlsx",
    kind: "file",
    badge: "XLSX",
    updated: "vor 2 Wochen",
    size: "96 KB",
    children: links("f8", ["verw"]),
  },
];

/** Each level by name, folders first; Thema rows keep their order. */
function sortByName(rows: Row[], dir: "ascending" | "descending"): Row[] {
  const sign = dir === "ascending" ? 1 : -1;
  return [...rows]
    .sort((a, b) => {
      if (a.kind === "link" || b.kind === "link") return 0;
      if ((a.kind === "folder") !== (b.kind === "folder"))
        return a.kind === "folder" ? -1 : 1;
      return sign * a.label.localeCompare(b.label, "de");
    })
    .map((r) =>
      r.children && r.kind !== "link"
        ? { ...r, children: sortByName(r.children, dir) }
        : r,
    );
}

/** Every row that can be selected (everything but Thema rows). */
function selectableIds(rows: Row[]): string[] {
  return rows.flatMap((r) =>
    r.kind === "link" ? [] : [r.id, ...selectableIds(r.children ?? [])],
  );
}
const SELECTABLE = selectableIds(ITEMS);

const itemOptions = {
  getId: (r: Row) => r.id,
  getLabel: (r: Row) => r.label,
  getChildren: (r: Row) => r.children,
  isSelectionDisabled: (r: Row) => r.kind === "link",
  setChildren: (r: Row, children: readonly Row[]) => ({ ...r, children: [...children] }),
};

/** German selection announcements instead of Base UI's English ones. */
function statusMessage({ change }: TreeGridStatusState): string {
  if (change?.type !== "selection") return "";
  if (change.count == null) {
    return change.item
      ? `${change.item.label} ${change.item.selected ? "ausgewählt" : "abgewählt"}.`
      : "";
  }
  if (change.count === 0) return "Keine Auswahl.";
  return change.count === 1
    ? "1 Eintrag ausgewählt."
    : `${change.count} Einträge ausgewählt.`;
}

function TypeBadge({ row }: { row: Row }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-5 w-[30px] shrink-0 items-center justify-center rounded-[5px] bg-surface-container text-[9px] font-semibold tracking-wide text-on-surface-variant"
    >
      {row.kind === "folder" ? <Folder className="size-3.5" /> : row.badge}
    </span>
  );
}

/**
 * The Themen chip. On a file with Themen it is the row's expansion trigger:
 * a click fans out one row per linked Thema below the file.
 */
function TopicsChip({ row }: { row: Row }) {
  const kids = row.children ?? [];
  if (row.kind === "folder") return null;
  if (!kids.length)
    return (
      <span className="text-[13px] text-on-surface-variant">Kein Thema</span>
    );
  const label = kids.length === 1 ? kids[0].label : `${kids.length} Themen`;
  return (
    <TreeGridRowExpansionTrigger
      bare
      labels={{
        expand: `${label}: verknüpfte Themen anzeigen`,
        collapse: `${label}: verknüpfte Themen ausblenden`,
      }}
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-full bg-surface-container-low px-2.5 text-[13px] font-medium text-on-surface",
        "outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-focus-ring",
        "data-expanded:bg-primary/10 data-expanded:text-primary",
        "[&_[data-chev]]:transition-transform data-expanded:[&_[data-chev]]:rotate-180 motion-reduce:[&_[data-chev]]:transition-none",
      )}
    >
      <span aria-hidden="true" className="inline-flex">
        {kids.map((k, i) => (
          <i
            key={k.id}
            className={cn(
              "block size-2.5 rounded-full ring-2 ring-surface-container-low",
              i > 0 && "-ms-[3px]",
            )}
            style={{ background: k.color }}
          />
        ))}
      </span>
      {label}
      <ChevronDown
        data-chev=""
        aria-hidden="true"
        className="size-3.5 text-on-surface-variant"
      />
    </TreeGridRowExpansionTrigger>
  );
}

function DateienTreeGrid() {
  const actionsRef = React.useRef<TreeGridActions<Row>>(null);
  const [log, setLog] = React.useState<string[]>([]);
  const note = (s: string) => setLog((l) => [s, ...l].slice(0, 6));
  const [sort, setSort] = React.useState<"ascending" | "descending">(
    "ascending",
  );
  const items = React.useMemo(
    () => createTreeGridItems(sortByName(ITEMS, sort), itemOptions),
    [sort],
  );
  const [selected, setSelected] = React.useState<string[]>([]);
  const all = selected.length === SELECTABLE.length;

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      {/* Uncontrolled items, so „Entfernen" can apply its transaction; a new order remounts the grid. */}
      <TreeGrid
        key={sort}
        defaultItems={items}
        defaultExpandedItems={["d-secanda", "f4"]}
        actionsRef={actionsRef}
        multiple
        selectedItems={selected}
        onSelectedItemsChange={(ids) =>
          setSelected([...(ids ?? [])].map(String))
        }
      >
        <TreeGridTable
          aria-label="Dateien"
          aria-description="Pfeiltasten bewegen, Pfeil rechts klappt auf, Tab erreicht die Aktionen einer Zeile"
          columns="minmax(0,1fr) 12rem 8.5rem 5.5rem 8rem"
        >
          <TreeGridHeaderRow>
            {/* 18 checkbox + 8 gap + 66 margin + 4 button padding = 96, where the names start. */}
            <TreeGridHeaderCell sort={sort} className="flex items-center gap-2">
              <TreeGridHeaderCheckbox
                aria-label="Alle auswählen"
                checked={all ? true : selected.length ? "indeterminate" : false}
                onCheckedChange={(on) => setSelected(on ? SELECTABLE : [])}
              />
              <TreeGridSortButton
                direction={sort}
                className="ms-[66px]"
                onClick={() =>
                  setSort((d) =>
                    d === "ascending" ? "descending" : "ascending",
                  )
                }
              >
                Name
              </TreeGridSortButton>
            </TreeGridHeaderCell>
            <TreeGridHeaderCell>Themen</TreeGridHeaderCell>
            <TreeGridHeaderCell>Aktualisiert</TreeGridHeaderCell>
            <TreeGridHeaderCell align="end">Größe</TreeGridHeaderCell>
            <TreeGridHeaderCell>
              <span className="sr-only">Aktionen</span>
            </TreeGridHeaderCell>
          </TreeGridHeaderRow>
          <TreeGridCollection>
            {(row: Row) =>
              row.kind === "link" ? (
                // A Thema row hangs off the file's chip: its content starts in the Themen column,
                // directly under the chip, in a tinted band with a rule. The name column stays
                // empty, so the row never reads as another file.
                <TreeGridRow
                  itemId={row.id}
                  className="min-h-10 hover:bg-transparent"
                >
                  <TreeGridCell />
                  <TreeGridCell className="self-stretch rounded-none border-s-2 border-primary/30 bg-primary/5 ps-3">
                    <span className="inline-flex h-6 min-w-0 items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-2 text-xs font-medium">
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: row.color }}
                      />
                      <span className="truncate">{row.label}</span>
                    </span>
                  </TreeGridCell>
                  {/* One full cell per column header (screen readers announce the right header,
                      arrows never land on a hidden cell); the band is painted across them. */}
                  <TreeGridCell className="self-stretch rounded-none bg-primary/5" />
                  <TreeGridCell className="self-stretch rounded-none bg-primary/5" />
                  <TreeGridCell
                    align="end"
                    className="gap-1 self-stretch rounded-none bg-primary/5 pe-1"
                  >
                    <TreeGridCellButton
                      variant="primary"
                      aria-label={`Thema ${row.label} öffnen`}
                      onClick={() => note(`Öffnen: ${row.id}`)}
                    >
                      Öffnen
                    </TreeGridCellButton>
                    <TreeGridCellButton
                      aria-label={`Aus Thema ${row.label} entfernen`}
                      onClick={() => {
                        note(`Entfernt: ${row.id}`);
                        actionsRef.current?.applyTransaction((t) =>
                          t.remove(row.id),
                        );
                      }}
                    >
                      Entfernen
                    </TreeGridCellButton>
                  </TreeGridCell>
                </TreeGridRow>
              ) : (
                <TreeGridRow itemId={row.id}>
                  <TreeGridCell>
                    <TreeGridRowCheckbox
                      aria-label={`${row.label} auswählen`}
                    />
                    <TreeGridIndent>
                      {/* The chevron means "contains files": folders only. A file's Thema rows open from its chip. */}
                      {row.kind === "folder" ? (
                        <TreeGridRowExpansionTrigger
                          labels={{
                            expand: `${row.label} aufklappen`,
                            collapse: `${row.label} zuklappen`,
                          }}
                        />
                      ) : (
                        <TreeGridRowExpansionSpacer />
                      )}
                      <TypeBadge row={row} />
                      <span className="truncate font-medium">{row.label}</span>
                      {row.domain && (
                        <span className="shrink-0 text-[13px] text-on-surface-variant">
                          {row.domain}
                        </span>
                      )}
                    </TreeGridIndent>
                  </TreeGridCell>
                  <TreeGridCell>
                    <TopicsChip row={row} />
                  </TreeGridCell>
                  <TreeGridCell muted>{row.updated}</TreeGridCell>
                  <TreeGridCell muted align="end">
                    {row.size}
                  </TreeGridCell>
                  <TreeGridCell align="end">
                    <TreeGridCellButton
                      variant="icon"
                      aria-label={`Weitere Aktionen für ${row.label}`}
                      onClick={() => note(`Menü: ${row.id}`)}
                    >
                      <MoreHorizontal />
                    </TreeGridCellButton>
                  </TreeGridCell>
                </TreeGridRow>
              )
            }
          </TreeGridCollection>
        </TreeGridTable>
        <TreeGridStatus>{statusMessage}</TreeGridStatus>
      </TreeGrid>
      <div className="text-xs text-on-surface-variant" aria-live="polite">
        {log.length
          ? log.map((l, i) => <div key={i}>{l}</div>)
          : "Aktionen erscheinen hier."}
      </div>
    </div>
  );
}

/** Folders → files → Thema links, with multi-select and per-link actions. */
export const Dateien: Story = {
  render: () => <DateienTreeGrid />,
};
