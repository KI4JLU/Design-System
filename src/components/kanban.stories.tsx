import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { GripVertical } from "lucide-react";
import { Card, CardContent, CardStrip } from "./card";
import { Eyebrow } from "./eyebrow";
import { IconAction } from "./icon-action";
import { Item, ItemContent, ItemDescription, ItemTitle } from "./item";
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
 * Built from the DS parts: each column is a `Card size="sm"` with a `CardStrip` as its head, the
 * cards are `Item`s. The board is a canvas with a dot grid (`background="dots"`, the default).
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
  note: string;
}

const columnNames: Record<string, string> = {
  open: "Offen",
  doing: "In Arbeit",
  review: "Prüfung",
  done: "Erledigt",
  archive: "Archiv",
};

const initial: Record<string, Task[]> = {
  open: [
    { id: "login", title: "Login-Seite", note: "Formular und Validierung" },
    { id: "search", title: "Suche", note: "Filter nach Datum" },
  ],
  doing: [{ id: "export", title: "Export", note: "CSV und PDF" }],
  review: [{ id: "notify", title: "Benachrichtigungen", note: "E-Mail bei neuen Kommentaren" }],
  done: [
    { id: "profile", title: "Profil", note: "Bild und Anzeigename" },
    { id: "help", title: "Hilfe", note: "Erste Schritte" },
  ],
  archive: [],
};

function TaskItem({ task }: { task: Task }) {
  return (
    <Item size="sm" variant="outline">
      <ItemContent>
        <ItemTitle>{task.title}</ItemTitle>
        <ItemDescription>{task.note}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

function Column({ id, tasks }: { id: string; tasks: Task[] }) {
  return (
    <KanbanColumn value={id} asChild>
      <Card size="sm">
        <CardStrip tone="muted" size="sm" className="flex items-center justify-between gap-2">
          <Eyebrow asChild>
            <h2>
              {columnNames[id]} · {tasks.length}
            </h2>
          </Eyebrow>
          <KanbanColumnHandle asChild>
            <IconAction label={`Spalte verschieben: ${columnNames[id]}`}>
              <GripVertical aria-hidden className="size-4" />
            </IconAction>
          </KanbanColumnHandle>
        </CardStrip>
        <CardContent>
          <KanbanColumnContent value={id}>
            {tasks.map((task) => (
              <KanbanItem key={task.id} value={task.id} asChild>
                <KanbanItemHandle asChild>
                  <div>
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
  const find = (id: string) => Object.values(value).flat().find((task) => task.id === id);
  return (
    // restoreOnCancel: Escape puts a card back where it was picked up.
    <Kanban value={value} onValueChange={setValue} getItemValue={(task) => task.id} restoreOnCancel>
      {/* Five columns side by side at any width (scrolling when narrow), so a card moves right by arrow key. */}
      <KanbanBoard className="auto-rows-auto grid-cols-[repeat(5,minmax(11rem,1fr))] items-start overflow-x-auto sm:grid-cols-[repeat(5,minmax(11rem,1fr))]">
        {Object.entries(value).map(([id, tasks]) => (
          <Column key={id} id={id} tasks={tasks} />
        ))}
      </KanbanBoard>
      <KanbanOverlay>
        {({ value: active, variant }) => {
          if (variant === "column") return <Column id={String(active)} tasks={value[String(active)] ?? []} />;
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
      "Offen · 2",
      "In Arbeit · 1",
      "Prüfung · 1",
      "Erledigt · 2",
      "Archiv · 0",
    ]);
    // The board is a canvas: the quiet container tone with a dot grid (DS addition).
    const board = canvasElement.querySelector<HTMLElement>("[data-slot=kanban-board]")!;
    await expect(board).toHaveAttribute("data-background", "dots");
    await expect(getComputedStyle(board).backgroundImage).toContain("radial-gradient");
    await expect(getComputedStyle(board).backgroundSize).toBe("20px 20px");
    const columns = canvasElement.querySelectorAll<HTMLElement>("[data-slot=kanban-column]");
    await expect(columns).toHaveLength(5);
    // One row: every column starts at the same height.
    const tops = new Set(Array.from(columns, (c) => Math.round(c.getBoundingClientRect().top)));
    await expect(tops.size).toBe(1);
    await expect(columns[0]).toHaveAttribute("data-slot", "kanban-column");
    // The column is the DS card at its small inset.
    await expect(columns[0]!.querySelector("[data-slot=card-content]")).not.toBeNull();
    await expect(getComputedStyle(columns[0]!.querySelector<HTMLElement>("[data-slot=card-content]")!).paddingLeft).toBe("12px");

    const login = canvas.getByText("Login-Seite").closest<HTMLElement>("[data-slot=kanban-item]")!;
    login.focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard(" ");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "In Arbeit · 2" })).toBeInTheDocument());
    await expect(canvas.getByRole("heading", { name: "Offen · 1" })).toBeInTheDocument();

    // Escape cancels a move: the card goes back to where it was picked up.
    const search = canvas.getByText("Suche").closest<HTMLElement>("[data-slot=kanban-item]")!;
    search.focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Offen · 1" })).toBeInTheDocument());
    await expect(canvas.getByRole("heading", { name: "In Arbeit · 2" })).toBeInTheDocument();
  },
};
