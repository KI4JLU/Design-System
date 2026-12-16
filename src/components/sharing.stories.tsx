import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Eye, Pencil, ShieldCheck } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  SharingBulkAdd,
  SharingInviteLinks,
  SharingMembers,
  SharingPending,
  type SharingMember,
  type SharingRole,
} from "./sharing";

/**
 * The people of a thing that is shared (a topic, a glossary, a folder): the
 * members with their role, names without an account yet, invite links, and
 * adding people by name.
 */
const meta = {
  title: "Components/Data Display/Sharing",
  component: SharingMembers,
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
// `component` names the set's main part for the docs; every story renders its own
// part with its own state, so none takes args.
type Story = StoryObj;

const roles: SharingRole[] = [
  { value: "view", label: "Lesen", icon: Eye },
  { value: "edit", label: "Bearbeiten", icon: Pencil, tone: "primary" },
  { value: "admin", label: "Verwalten", icon: ShieldCheck, tone: "secondary" },
];

const members: SharingMember[] = [
  { id: "1", name: "Ada Lovelace", username: "ada", initials: "AL", role: "owner" },
  { id: "2", name: "Grace Hopper", username: "grace", initials: "GH", role: "edit" },
  { id: "3", name: "Maximilian Freiherr von und zu Hohenlohe-Waldenburg-Schillingsfürst", username: "max", initials: "MF", role: "view" },
];

/**
 * The people of a shared thing, as a topic's or a glossary's settings show them: the owner as a
 * badge, everyone else with a role picker and a menu, and the names still waiting for an account.
 * A long name is cut and the controls stay inside the row.
 */
export const Members: Story = {
  render: () => {
    const [rows, setRows] = React.useState(members);
    return (
      <div className="flex max-w-xl flex-col gap-stack-md">
        <SharingMembers
          members={rows}
          roles={roles}
          ownerRole="owner"
          onRoleChange={(member, role) => setRows((prev) => prev.map((m) => (m.id === member.id ? { ...m, role } : m)))}
          actionsOf={(member) => [
            { label: "Entfernen", destructive: true, onSelect: () => setRows((prev) => prev.filter((m) => m.id !== member.id)) },
          ]}
        />
        <SharingPending pending={[{ username: "neu.person", role: "view" }]} roles={roles} onRevoke={() => {}} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const grace = within(canvas.getByTestId("member-row-2"));
    await expect(grace.getByRole("combobox", { name: "Rolle: @grace" })).toHaveTextContent("Bearbeiten");
    const long = within(canvas.getByTestId("member-row-3")).getByText(/Hohenlohe/);
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await expect(canvas.getByText("@neu.person")).toBeInTheDocument();
  },
};

/** Creating an invite link needs a title; the list shows each link's role and use. */
export const InviteLinks: Story = {
  render: () => {
    const onCreate = fn(async () => true);
    return (
      <div className="max-w-2xl">
        <SharingInviteLinks
          links={[
            { id: "a", title: "Seminar Sommer", role: "edit", usage: "3× verwendet", usageTitle: "Zuletzt: 01.12.2026" },
            { id: "b", title: "Gäste", role: "view", usage: "Noch nie verwendet" },
          ]}
          roles={roles}
          onCreate={onCreate}
          onCopy={() => {}}
          onRevoke={() => {}}
        />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Erstellen" })).toBeDisabled();
    await userEvent.type(canvas.getByLabelText(/Titel/), "Workshop");
    await expect(canvas.getByRole("button", { name: "Erstellen" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Kopieren: Gäste" })).toBeVisible();
  },
};

/** Adding people by name: committed names become chips; a name that cannot be added says why. */
export const BulkAdd: Story = {
  render: () => {
    const [query, setQuery] = React.useState("");
    const [names, setNames] = React.useState<string[]>([]);
    const [role, setRole] = React.useState("view");
    return (
      <div className="max-w-xl">
        <SharingBulkAdd
          chips={names.map((n) => ({ key: n, label: n, tone: n === "unbekannt" ? "error" : "default", status: n === "unbekannt" ? "Kein Konto" : undefined }))}
          query={query}
          onQueryChange={setQuery}
          onCommit={(parts) => setNames((prev) => [...prev, ...parts])}
          onRemoveLast={() => setNames((prev) => prev.slice(0, -1))}
          onRemoveChip={(key) => setNames((prev) => prev.filter((n) => n !== key))}
          onUploadFile={() => {}}
          roles={roles}
          role={role}
          onRoleChange={setRole}
          onSubmit={() => {}}
        />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Benutzernamen" }), "ada, grace,");
    const chips = within(canvas.getByRole("list", { name: "Ausgewählte Personen" }));
    await expect(chips.getAllByRole("listitem")).toHaveLength(2);
  },
};
