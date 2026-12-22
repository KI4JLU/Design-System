import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AlignLeft, GripHorizontal, Plus } from "lucide-react";
import { ActionMenu } from "./action-menu";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Editable, EditableArea, EditableInput, EditablePreview } from "./editable";
import { IconAction } from "./icon-action";
import { Item, ItemContent, ItemDescription, ItemFooter, ItemTitle } from "./item";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "./kanban";

/**
 * A board (ReUI `kanban`): cards move within a column and between columns, columns reorder — by
 * pointer, and by keyboard (focus a card, Space to pick it up, the arrow keys, Space to drop). The
 * board is controlled (`value`, `onValueChange`); `onValueCommit` reports the order after a drop.
 * Built from the DS parts: each column is a `Card size="xs"` (a column of tiles: the cards 8px
 * from its edge, its title in line with their text) whose `CardHeader` holds the column's name and
 * its actions (add, more) at the end; the grip over its top edge moves the column. A card is a filled `Item`
 * (`variant="muted"`, `size="compact"`): its key, its title, a label (`Badge dot color`: a tint of
 * the label's colour, a ring in it only at raised contrast) and a footer with a description mark and the assignee
 * (`Avatar tone="neutral"`). The board is a canvas
 * with a dot grid (`background="dots"`, the default).
 */
const meta = {
  title: "Components/Data Display/Kanban",
  component: Kanban,
  subcomponents: { KanbanBoard, KanbanColumn, KanbanColumnHandle, KanbanColumnContent, KanbanItem, KanbanItemHandle, KanbanOverlay },
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
// The board is controlled; the story owns its state, so it takes no args.
type Story = StoryObj;

interface Task {
  id: string;
  title: string;
  label?: { name: string; color: string };
  /** The card has a description (the mark in its footer). */
  described?: boolean;
  /** The assignee's initials. */
  assignee?: string;
}

const columnNames: Record<string, string> = {
  open: "Angefordert",
  doing: "In Arbeit",
  review: "Prüfung",
  done: "Erledigt",
  archive: "Archiv",
};

const feature = { name: "Feature", color: "var(--color-category-3)" };
const docs = { name: "Dokumentation", color: "var(--color-category-5)" };

const initial: Record<string, Task[]> = {
  open: [
    { id: "APP-101", title: "Formular zur Anmeldung mit Validierung", label: feature, described: true, assignee: "AB" },
    { id: "APP-102", title: "Hilfeseite: häufige Fragen", label: docs, described: true },
    { id: "APP-103", title: "Abstimmung zum Release" },
  ],
  doing: [{ id: "APP-104", title: "Einstellungen für Benachrichtigungen", described: true, assignee: "CD" }],
  review: [{ id: "APP-105", title: "Export als PDF", label: feature, assignee: "AB" }],
  done: [
    { id: "APP-106", title: "Anmeldung über Single Sign-on", label: feature, described: true },
    { id: "APP-107", title: "Hilfe: Erste Schritte", label: docs },
  ],
  archive: [],
};

/**
 * The drag grip, as on Atlas's topic cards (`KbCard`): centred, shown on hover and to the keyboard.
 * `place`: its top offset and height inside the element's top edge.
 */
const grip = (hover: string, place = "top-0.5 h-5") =>
  `absolute ${place} left-1/2 z-10 w-9 -translate-x-1/2 cursor-grab text-on-surface-variant opacity-0 transition-opacity focus-visible:opacity-100 ${hover}`;

function TaskItem({ task }: { task: Task }) {
  const footer = task.described || task.assignee;
  return (
    <Item size="compact" variant="muted">
      <ItemContent>
        <ItemDescription>{task.id}</ItemDescription>
        <ItemTitle>{task.title}</ItemTitle>
      </ItemContent>
      {task.label && (
        <ItemFooter>
          <Badge dot color={task.label.color}>
            {task.label.name}
          </Badge>
        </ItemFooter>
      )}
      {footer && (
        <ItemFooter>
          {task.described ? <AlignLeft role="img" aria-label="Hat eine Beschreibung" className="size-4 text-on-surface-variant" /> : <span />}
          {task.assignee && <Avatar size="xs" tone="neutral" initials={task.assignee} aria-label={`Zugewiesen: ${task.assignee}`} />}
        </ItemFooter>
      )}
    </Item>
  );
}

interface ColumnActions {
  /** Renames the column (a click on its title edits it in place). */
  onRename?: (name: string) => void;
  /** Adds a new card at the column's end. */
  onAdd?: () => void;
  /** Moves the column's cards to the archive. */
  onArchive?: () => void;
}

function Column({ id, name, tasks, onAdd, onArchive, onRename }: { id: string; name: string; tasks: Task[] } & ColumnActions) {
  // A blank name is not saved: the title starts over from the last name (Editable keeps the draft
  // it submitted, so it is mounted afresh).
  const [attempt, setAttempt] = useState(0);
  return (
    <KanbanColumn value={id} asChild>
      <Card size="xs" className="relative">
        {/* The column's grip sits inside its top edge, centred (shown on hover and focus; always on
            touch, where nothing else starts a column's drag); the head starts 16px down to leave it
            room, and keeps its title at the start and its actions at the end. */}
        <KanbanColumnHandle asChild className={grip("group-hover/kanban-column:opacity-100 [@media(hover:none)]:opacity-100", "top-1 h-4")}>
          <IconAction label={`Spalte verschieben: ${name}`}>
            <GripHorizontal aria-hidden className="size-4" />
          </IconAction>
        </KanbanColumnHandle>
        {/* pt-4: an inset for the overlaid grip (CMP-02 allows a single-side inset for it). */}
        <CardHeader className="flex-row items-center gap-1 pt-4">
          {/* The title edits in place (Editable): a click turns it into a field, Enter or leaving it
              saves, Escape keeps the old name. It stays the column's heading. */}
          <CardTitle size="sm" asChild>
            <Editable
              key={`${name}-${attempt}`}
              render={<h2 />}
              className="flex-1"
              defaultValue={name}
              onSubmit={(next) => (next.trim() ? onRename?.(next.trim()) : setAttempt((n) => n + 1))}
              placeholder="Spaltenname"
            >
              <EditableArea render={<span />}>
                {/* A block, so a long name ends in an ellipsis before the actions. */}
                <EditablePreview render={<span className="block" />} />
                <EditableInput aria-label={`Spaltenname: ${name}`} />
              </EditableArea>
              <span className="sr-only">{` · ${tasks.length} ${tasks.length === 1 ? "Karte" : "Karten"}`}</span>
            </Editable>
          </CardTitle>
          <IconAction label={`Karte hinzufügen: ${name}`} onClick={onAdd}>
            <Plus aria-hidden className="size-4" />
          </IconAction>
          <ActionMenu
            label={`Aktionen: ${name}`}
            actions={
              id === "archive" || tasks.length === 0
                ? [{ label: "Neue Karte", onSelect: () => onAdd?.() }]
                : [
                    { label: "Neue Karte", onSelect: () => onAdd?.() },
                    { label: "Alle archivieren", onSelect: () => onArchive?.() },
                  ]
            }
          />
        </CardHeader>
        <CardContent>
          <KanbanColumnContent value={id}>
            {tasks.map((task) => (
              // The whole card is the handle, as on Atlas's topic cards: the pointer drags it after
              // 10px, a long press on touch, and it is the one keyboard stop (Space picks it up).
              <KanbanItem key={task.id} value={task.id} asChild>
                <KanbanItemHandle asChild>
                  <div className="group/kanban-card relative rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus-ring">
                    {/* The grip of the topic cards, a hint only: over the card's top edge, on hover
                        and while the card has the keyboard focus. */}
                    <GripHorizontal
                      aria-hidden
                      className="absolute top-1 left-1/2 z-10 size-4 -translate-x-1/2 text-on-surface-variant opacity-0 transition-opacity group-hover/kanban-card:opacity-100 group-focus-visible/kanban-card:opacity-100"
                    />
                    <TaskItem task={task} />
                  </div>
                </KanbanItemHandle>
              </KanbanItem>
            ))}
          </KanbanColumnContent>
        </CardContent>
      </Card>
    </KanbanColumn>
  );
}

function Board() {
  const [value, setValue] = useState(initial);
  const [names, setNames] = useState(columnNames);
  const find = (id: string) => Object.values(value).flat().find((task) => task.id === id);
  // A new card's key: one above the highest on the board.
  const add = (column: string) =>
    setValue((v) => {
      const next = Math.max(...Object.values(v).flat().map((task) => Number(task.id.slice(4)))) + 1;
      return { ...v, [column]: [...v[column]!, { id: `APP-${next}`, title: "Neue Karte" }] };
    });
  const archive = (column: string) =>
    setValue((v) => ({ ...v, [column]: [], archive: [...v.archive!, ...v[column]!] }));
  return (
    // restoreOnCancel: Escape puts a card back where it was picked up.
    <Kanban value={value} onValueChange={setValue} getItemValue={(task) => task.id} restoreOnCancel>
      {/* Five columns side by side at any width (scrolling when narrow), so a card moves right by arrow key. */}
      <KanbanBoard className="auto-rows-auto grid-cols-[repeat(5,minmax(15rem,1fr))] items-start overflow-x-auto sm:grid-cols-[repeat(5,minmax(15rem,1fr))]">
        {Object.entries(value).map(([id, tasks]) => (
          <Column
            key={id}
            id={id}
            name={names[id]!}
            tasks={tasks}
            onAdd={() => add(id)}
            onArchive={() => archive(id)}
            onRename={(name) => setNames((n) => ({ ...n, [id]: name }))}
          />
        ))}
      </KanbanBoard>
      <KanbanOverlay>
        {({ value: active, variant }) => {
          if (variant === "column") return <Column id={String(active)} name={names[String(active)]!} tasks={value[String(active)] ?? []} />;
          const task = find(String(active));
          return task ? <TaskItem task={task} /> : null;
        }}
      </KanbanOverlay>
    </Kanban>
  );
}

/** Five columns, as in a team's board. */
export const Board5: Story = {
  name: "Board",
  render: () => <Board />,
  // Oracle: five columns with their counts; a card moves to the next column by keyboard.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Angefordert · 3 Karten",
      "In Arbeit · 1 Karte",
      "Prüfung · 1 Karte",
      "Erledigt · 2 Karten",
      "Archiv · 0 Karten",
    ]);
    // The board is a canvas: the quiet container tone with a dot grid (DS addition).
    const board = canvasElement.querySelector<HTMLElement>("[data-slot=kanban-board]")!;
    await expect(board).toHaveAttribute("data-background", "dots");
    await expect(getComputedStyle(board).backgroundImage).toContain("radial-gradient");
    await expect(getComputedStyle(board).backgroundSize).toBe("20px 20px");
    // Flat: the columns keep the card's own shadow; the canvas is darker than they are.
    const column = board.querySelector<HTMLElement>("[data-slot=kanban-column]")!;
    await expect(getComputedStyle(column).boxShadow).not.toContain("0px 4px 6px -1px");
    const lightness = (el: HTMLElement) => {
      const probe = document.createElement("canvas").getContext("2d")!;
      probe.fillStyle = getComputedStyle(el).backgroundColor;
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      return r! + g! + b!;
    };
    await expect(lightness(board)).toBeLessThan(lightness(column));
    const columns = canvasElement.querySelectorAll<HTMLElement>("[data-slot=kanban-column]");
    await expect(columns).toHaveLength(5);
    // One row: every column starts at the same height.
    const tops = new Set(Array.from(columns, (c) => Math.round(c.getBoundingClientRect().top)));
    await expect(tops.size).toBe(1);
    await expect(columns[0]).toHaveAttribute("data-slot", "kanban-column");
    // The column is the DS card as a column of tiles: the cards 8px from its edge.
    await expect(columns[0]!.querySelector("[data-slot=card-content]")).not.toBeNull();
    await expect(getComputedStyle(columns[0]!.querySelector<HTMLElement>("[data-slot=card-content]")!).paddingLeft).toBe("8px");

    canvas.getByText("Hilfeseite: häufige Fragen").closest<HTMLElement>("[data-slot=kanban-item]")!.focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard(" ");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "In Arbeit · 2 Karten" })).toBeInTheDocument());
    await expect(canvas.getByRole("heading", { name: "Angefordert · 2 Karten" })).toBeInTheDocument();

    // A click on a column's title edits it in place; Enter saves the new name.
    await userEvent.click(canvas.getByRole("button", { name: "Prüfung" }));
    const field = await canvas.findByRole("textbox", { name: "Spaltenname: Prüfung" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.clear(field);
    await userEvent.type(field, "Review{Enter}");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Review · 1 Karte" })).toBeInTheDocument());

    // A blank name is not saved: the title shows the last name again.
    await userEvent.click(canvas.getByRole("button", { name: "Review" }));
    const blank = await canvas.findByRole("textbox", { name: "Spaltenname: Review" });
    await waitFor(() => expect(blank).toHaveFocus());
    await userEvent.clear(blank);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Review · 1 Karte" })).toBeInTheDocument());

    // A long name ends in an ellipsis inside the title, before the column's actions.
    const preview = canvas.getByRole("button", { name: "Review" });
    await expect(getComputedStyle(preview).display).toBe("block");
    await expect(getComputedStyle(preview).textOverflow).toBe("ellipsis");

    // Escape cancels a move: the card goes back to where it was picked up.
    canvas.getByText("Abstimmung zum Release").closest<HTMLElement>("[data-slot=kanban-item]")!.focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Angefordert · 2 Karten" })).toBeInTheDocument());
    await expect(canvas.getByRole("heading", { name: "In Arbeit · 2 Karten" })).toBeInTheDocument();
  },
};

/** The same board to try out: no test runs on it, so nothing moves on its own. */
export const Playground: Story = {
  render: () => <Board />,
};
