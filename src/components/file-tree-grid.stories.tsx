import type { Meta, StoryObj } from "@storybook/react-vite";
import { TreeGrid } from "../vendor/base-ui/tree-grid";
import { Check, ChevronRight, CircleAlert, Folder, LoaderCircle, Minus, MoreHorizontal } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/utils";

/**
 * SPIKE (not a DS component): the Dateien list from KI4JLU/Atlas#219 as a
 * W3C treegrid on Base UI's unreleased `TreeGrid` (mui/base-ui#6212, installed
 * from its pkg.pr.new preview build). Folders → files → one sub-row per Thema
 * link with its embedding status and the actions „Erneut einbetten" /
 * „Entfernen". Evaluates keyboard, screen reader and multi-select before a
 * real `FileTreeGrid` compound component is designed.
 */
const meta = {
  title: "Experiments/File TreeGrid (Base UI PR)",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type EmbedStatus = "done" | "run" | "err";

interface Row extends TreeGrid.DefaultItem {
  kind: "folder" | "file" | "link";
  badge?: string;
  domain?: string;
  updated?: string;
  size?: string;
  /** Thema colour (link rows) */
  color?: string;
  status?: EmbedStatus;
  progress?: string;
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

function links(fileId: string, l: Array<[TKey, EmbedStatus, string?]>): Row[] {
  return l.map(([k, status, progress]) => ({
    id: `${fileId}:${k}`,
    label: T[k].name,
    kind: "link",
    color: T[k].color,
    status,
    progress,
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
      { id: "f1", label: "SystemC3-0555-0831.pdf", kind: "file", badge: "PDF", updated: "vor 2 Stunden", size: "4,6 MB", children: links("f1", [["sec", "done"]]) },
      { id: "f7", label: "Manteltarifvertrag TV-H 2024.pdf", kind: "file", badge: "PDF", updated: "vor 1 Woche", size: "2,2 MB", children: links("f7", [["sec", "done"], ["verw", "done"]]) },
    ],
  },
  { id: "f4", label: "API-Service Entwicklung Selfservice.pdf", kind: "file", badge: "PDF", updated: "vor 5 Stunden", size: "1,8 MB", children: links("f4", [["ki", "done"], ["plone", "done"], ["faq", "err"]]) },
  { id: "f2", label: "Beschaffungsordnung der JLU", kind: "file", badge: "WEB", domain: "uni-giessen.de", updated: "vor 1 Minute", size: "—", children: links("f2", [["plone", "done"], ["verw", "run", "3/4"]]) },
  { id: "f3", label: "Dienstvereinbarung_Telearbeit_2025.pdf", kind: "file", badge: "PDF", updated: "vor 1 Stunde", size: "820 KB" },
  { id: "f10", label: "Ablauf Dienstreiseantrag", kind: "file", badge: "TXT", domain: "Text", updated: "gestern", size: "4 KB", children: links("f10", [["verw", "done"]]) },
  { id: "f8", label: "Urlaubsantrag_Vorlage.xlsx", kind: "file", badge: "XLSX", updated: "vor 2 Wochen", size: "96 KB", children: links("f8", [["verw", "err"]]) },
];

/**
 * Thema link rows show status and actions but are not selectable: selection
 * (checkbox, Space, Shift+arrow ranges) covers folders and files only.
 */
const ITEM_COLLECTION = TreeGrid.createItems(ITEMS, {
  getId: (r) => r.id,
  getLabel: (r) => r.label,
  getChildren: (r) => r.children,
  isSelectionDisabled: (r) => r.kind === "link",
  setChildren: (r, children) => ({ ...r, children: [...children] }),
});

/** German selection announcements instead of the built-in English ones. */
function statusMessage({ change }: TreeGrid.Status.State): string {
  if (change?.type !== "selection") return "";
  if (change.count == null) {
    return change.item ? `${change.item.label} ${change.item.selected ? "ausgewählt" : "abgewählt"}.` : "";
  }
  if (change.count === 0) return "Keine Auswahl.";
  return change.count === 1 ? "1 Eintrag ausgewählt." : `${change.count} Einträge ausgewählt.`;
}

const STATUS_LABEL: Record<EmbedStatus, string> = {
  done: "Eingebettet",
  run: "Einbetten",
  err: "Fehlgeschlagen",
};

function worst(children: Row[] | undefined): EmbedStatus | null {
  if (!children?.length) return null;
  if (children.some((c) => c.status === "err")) return "err";
  if (children.some((c) => c.status === "run")) return "run";
  return "done";
}

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_12rem_8.5rem_5.5rem_8rem]";

const ROW =
  `${COLUMNS} min-h-12 items-center rounded-[10px] px-2 text-sm text-on-surface outline-none select-none ` +
  "hover:bg-surface-container-low data-selected:bg-primary/10 " +
  "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset " +
  "data-[kind=link]:min-h-10";

const CELL_FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-md";

const NAME_CELL = `${CELL_FOCUS} flex min-w-0 items-center gap-2 py-1`;

/** Indents by level; the checkbox stays in one column outside it. */
const HIERARCHY = "flex min-w-0 flex-1 items-center gap-2 ps-[calc(1.5rem*(var(--tree-item-level)-1))]";

const ICON_BUTTON =
  "inline-flex size-7 items-center justify-center rounded-md text-on-surface-variant " +
  "hover:bg-surface-container-high hover:text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

const TEXT_BUTTON =
  "rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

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

function StatusText({ status, progress }: { status: EmbedStatus; progress?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap",
        status === "done" && "text-on-surface-variant",
        status === "run" && "text-info",
        status === "err" && "text-error",
      )}
    >
      {status === "done" && <Check aria-hidden="true" className="size-3.5 text-success" />}
      {status === "run" && <LoaderCircle aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />}
      {status === "err" && <CircleAlert aria-hidden="true" className="size-3.5" />}
      {STATUS_LABEL[status]}
      {progress ? ` ${progress}` : ""}
    </span>
  );
}

function TopicsSummary({ row }: { row: Row }) {
  const kids = row.children ?? [];
  if (row.kind === "folder") return null;
  if (!kids.length) return <span className="text-[13px] text-on-surface-variant">Kein Thema</span>;
  const w = worst(kids);
  const label = kids.length === 1 ? kids[0].label : `${kids.length} Themen`;
  return (
    <span className="inline-flex h-7 items-center gap-2 rounded-full bg-surface-container-low px-2.5 text-[13px] font-medium">
      <span aria-hidden="true" className="inline-flex">
        {kids.map((k, i) => (
          <i
            key={k.id}
            className={cn("block size-2.5 rounded-full ring-2 ring-surface-container-low", i > 0 && "-ms-[3px]")}
            style={{ background: k.color }}
          />
        ))}
      </span>
      {label}
      {w === "run" && <LoaderCircle aria-hidden="true" className="size-3.5 text-info motion-safe:animate-spin" />}
      {w === "err" && <CircleAlert aria-hidden="true" className="size-3.5 text-error" />}
      {w && w !== "done" && (
        <span className="sr-only">
          {w === "err" ? `, ${kids.filter((k) => k.status === "err").length} fehlgeschlagen` : ", wird eingebettet"}
        </span>
      )}
    </span>
  );
}

function FileTreeGridSpike() {
  const actionsRef = React.useRef<TreeGrid.Root.Actions<Row>>(null);
  const [log, setLog] = React.useState<string[]>([]);
  const note = (s: string) => setLog((l) => [s, ...l].slice(0, 6));

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <TreeGrid.Root
        defaultItems={ITEM_COLLECTION}
        defaultExpandedItems={["d-secanda", "f4"]}
        actionsRef={actionsRef}
        multiple
      >
        <TreeGrid.Table
          aria-label="Dateien"
          aria-description="Pfeiltasten bewegen, Pfeil rechts klappt auf, Tab erreicht die Aktionen einer Zeile"
          className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-1"
        >
          <TreeGrid.HeaderRow className={`${COLUMNS} h-9 items-center border-b border-outline-variant px-2 text-xs font-medium text-on-surface-variant`}>
            <TreeGrid.HeaderCell className="ps-[96px]">Name</TreeGrid.HeaderCell>
            <TreeGrid.HeaderCell>Themen</TreeGrid.HeaderCell>
            <TreeGrid.HeaderCell>Aktualisiert</TreeGrid.HeaderCell>
            <TreeGrid.HeaderCell className="text-end">Größe</TreeGrid.HeaderCell>
            <TreeGrid.HeaderCell>
              <span className="sr-only">Aktionen</span>
            </TreeGrid.HeaderCell>
          </TreeGrid.HeaderRow>
          <TreeGrid.Collection>
            {(row: Row) => (
              <TreeGrid.Row itemId={row.id} data-kind={row.kind} className={ROW}>
                <TreeGrid.Cell className={NAME_CELL}>
                  {row.kind !== "link" ? (
                    <TreeGrid.RowCheckbox aria-label={`${row.label} auswählen`} className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-outline bg-surface-container-lowest outline-none focus-visible:ring-2 focus-visible:ring-focus-ring data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary">
                      <TreeGrid.RowCheckboxIndicator keepMounted className="group text-on-primary">
                        <Check className="hidden size-3 group-data-checked:block" strokeWidth={3} />
                        <Minus className="hidden size-3 group-data-indeterminate:block" strokeWidth={3} />
                      </TreeGrid.RowCheckboxIndicator>
                    </TreeGrid.RowCheckbox>
                  ) : (
                    <span className="w-[18px] shrink-0" />
                  )}
                  <div className={HIERARCHY}>
                  {/* A leaf renders no trigger; the slot keeps its width so names line up. */}
                  <span className="inline-flex w-6 shrink-0">
                    <TreeGrid.RowExpansionTrigger className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high data-expanded:[&_svg]:rotate-90 [&_svg]:transition-transform">
                      <ChevronRight className="size-4" />
                    </TreeGrid.RowExpansionTrigger>
                  </span>
                  {row.kind === "link" ? (
                    <>
                      <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: row.color }} />
                      <span className="truncate text-[13px] font-medium">{row.label}</span>
                    </>
                  ) : (
                    <>
                      <TypeBadge row={row} />
                      <span className="truncate font-medium">{row.label}</span>
                      {row.domain && <span className="shrink-0 text-[13px] text-on-surface-variant">{row.domain}</span>}
                    </>
                  )}
                  </div>
                </TreeGrid.Cell>
                <TreeGrid.Cell className={CELL_FOCUS}>
                  {row.kind === "link" && row.status ? (
                    <StatusText status={row.status} progress={row.progress} />
                  ) : (
                    <TopicsSummary row={row} />
                  )}
                </TreeGrid.Cell>
                <TreeGrid.Cell className={cn(CELL_FOCUS, "text-[13px] tabular-nums text-on-surface-variant")}>{row.updated}</TreeGrid.Cell>
                <TreeGrid.Cell className={cn(CELL_FOCUS, "text-end text-[13px] tabular-nums text-on-surface-variant")}>{row.size}</TreeGrid.Cell>
                <TreeGrid.Cell className="flex items-center justify-end gap-1">
                  {row.kind === "link" ? (
                    <>
                      {row.status === "err" && (
                        <TreeGrid.CellButton className={TEXT_BUTTON} onClick={() => note(`Erneut einbetten: ${row.id}`)}>
                          Erneut
                        </TreeGrid.CellButton>
                      )}
                      <TreeGrid.CellButton
                        aria-label={`Aus Thema ${row.label} entfernen`}
                        className={cn(TEXT_BUTTON, "text-on-surface-variant hover:bg-surface-container-high")}
                        onClick={() => {
                          note(`Entfernt: ${row.id}`);
                          actionsRef.current?.applyTransaction((t) => t.remove(row.id));
                        }}
                      >
                        Entfernen
                      </TreeGrid.CellButton>
                    </>
                  ) : (
                    <TreeGrid.CellButton aria-label={`Weitere Aktionen für ${row.label}`} className={ICON_BUTTON} onClick={() => note(`Menü: ${row.id}`)}>
                      <MoreHorizontal className="size-4" />
                    </TreeGrid.CellButton>
                  )}
                </TreeGrid.Cell>
              </TreeGrid.Row>
            )}
          </TreeGrid.Collection>
        </TreeGrid.Table>
        <TreeGrid.Status className="sr-only">{statusMessage}</TreeGrid.Status>
      </TreeGrid.Root>
      <div className="text-xs text-on-surface-variant" aria-live="polite">
        {log.length ? log.map((l, i) => <div key={i}>{l}</div>) : "Aktionen erscheinen hier."}
      </div>
    </div>
  );
}

/** Folders → files → Thema links, with multi-select and per-link actions. */
export const DateienTreeGrid: Story = {
  render: () => <FileTreeGridSpike />,
};
