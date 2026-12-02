import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Eye, Pencil } from "lucide-react";
import {
  SharingBulkAdd,
  SharingInviteLinks,
  SharingMembers,
  SharingPending,
  SharingRoleSelect,
  type SharingMember,
  type SharingRole,
} from "./sharing";

/*
 * Oracle: the DOM as assistive technology sees it (roles, names, list items) and the fixture's
 * own literals — the callback arguments a click or a pick must therefore produce.
 */

const roles: SharingRole[] = [
  { value: "view", label: "Lesen", icon: Eye },
  { value: "edit", label: "Bearbeiten", icon: Pencil, tone: "primary" },
];

const members: SharingMember[] = [
  { id: "u1", name: "Ada Lovelace", username: "ada", initials: "AL", role: "owner" },
  { id: "u2", name: "Grace Hopper", username: "grace", initials: "GH", role: "view" },
];

describe("SharingRoleSelect", () => {
  it("shows the chosen role under the given accessible name", () => {
    render(<SharingRoleSelect roles={roles} value="edit" onValueChange={() => {}} label="Rolle" />);
    const trigger = screen.getByRole("combobox", { name: "Rolle" });
    expect(trigger).toHaveTextContent("Bearbeiten");
    expect(trigger).toHaveAttribute("data-slot", "sharing-role-select");
  });

  it("is compact by default and as wide as its column with `wide`", () => {
    const { rerender } = render(<SharingRoleSelect roles={roles} value="view" onValueChange={() => {}} label="Rolle" />);
    expect(screen.getByRole("combobox")).toHaveClass("w-36");
    rerender(<SharingRoleSelect roles={roles} value="view" onValueChange={() => {}} label="Rolle" wide />);
    expect(screen.getByRole("combobox")).toHaveClass("w-full", "max-w-xs");
  });
});

describe("SharingMembers", () => {
  const renderMembers = (props: Partial<React.ComponentProps<typeof SharingMembers>> = {}) =>
    render(
      <SharingMembers
        members={members}
        roles={roles}
        ownerRole="owner"
        onRoleChange={() => {}}
        actionsOf={(m) => [{ label: `Entfernen ${m.username}`, destructive: true, onSelect: () => {} }]}
        {...props}
      />,
    );

  it("is a section named by its heading, with the member count", () => {
    renderMembers();
    const section = screen.getByRole("region", { name: "Alle Mitglieder" });
    expect(within(section).getByText("2")).toBeInTheDocument();
    expect(within(section).getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows the owner as a badge and everyone else with a role picker and a menu", () => {
    renderMembers();
    const owner = screen.getByTestId("member-row-u1");
    expect(within(owner).getByText("Eigentümer")).toBeInTheDocument();
    expect(within(owner).queryByRole("combobox")).toBeNull();
    expect(within(owner).queryByRole("button")).toBeNull();
    const grace = screen.getByTestId("member-row-u2");
    expect(within(grace).getByRole("combobox", { name: "Rolle: @grace" })).toHaveTextContent("Lesen");
    expect(within(grace).getByRole("button", { name: "Aktionen für @grace" })).toBeInTheDocument();
  });

  it("shows the draft a caller keeps instead of the stored role", () => {
    renderMembers({ roleOf: (m) => (m.id === "u2" ? "edit" : m.role) });
    expect(screen.getByRole("combobox", { name: "Rolle: @grace" })).toHaveTextContent("Bearbeiten");
  });

  it("reports the member and the role that was picked", async () => {
    const onRoleChange = vi.fn();
    renderMembers({ onRoleChange });
    await userEvent.click(screen.getByRole("combobox", { name: "Rolle: @grace" }));
    await userEvent.click(await screen.findByRole("option", { name: "Bearbeiten" }));
    expect(onRoleChange).toHaveBeenCalledWith(members[1], "edit");
  });

  it("offers the actions the caller built for that member", async () => {
    renderMembers();
    await userEvent.click(screen.getByRole("button", { name: "Aktionen für @grace" }));
    expect(await screen.findByRole("menuitem", { name: "Entfernen grace" })).toBeInTheDocument();
  });

  it("names the spinner while it loads, and takes the words from `labels`", () => {
    renderMembers({ loading: true, labels: { heading: "Members", loading: "Loading" } });
    expect(screen.getByRole("region", { name: "Members" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });

  it("shows no list for no members", () => {
    renderMembers({ members: [] });
    expect(screen.queryByRole("list")).toBeNull();
  });
});

describe("SharingPending", () => {
  it("renders nothing without pending invites", () => {
    const { container } = render(<SharingPending pending={[]} roles={roles} onRevoke={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("lists each name with its role and withdraws the one asked", async () => {
    const onRevoke = vi.fn();
    render(
      <SharingPending
        pending={[{ username: "new1", role: "edit" }, { username: "new2", role: "view" }]}
        roles={roles}
        onRevoke={onRevoke}
      />,
    );
    expect(screen.getByRole("heading", { name: "Ausstehende Einladungen" })).toBeInTheDocument();
    const row = screen.getByTestId("pending-row-new1");
    expect(within(row).getByText("@new1")).toBeInTheDocument();
    expect(within(row).getByText("Bearbeiten")).toBeInTheDocument();
    await userEvent.click(within(row).getByRole("button", { name: "Einladung für @new1 zurückziehen" }));
    expect(onRevoke).toHaveBeenCalledWith("new1");
    // Two invites: each button says whose invite it withdraws.
    expect(screen.getByRole("button", { name: "Einladung für @new2 zurückziehen" })).toBeInTheDocument();
  });

  it("shows the stored role for a role it does not know, never another one's label", () => {
    render(<SharingPending pending={[{ username: "x", role: "gone" }]} roles={roles} onRevoke={() => {}} />);
    const row = within(screen.getByTestId("pending-row-x"));
    expect(row.getByText("gone")).toBeInTheDocument();
    expect(row.queryByText("Lesen")).toBeNull();
  });
});

describe("SharingInviteLinks", () => {
  const links = [
    { id: "l1", title: "Seminar", role: "edit", usage: "3× verwendet", usageTitle: "Zuletzt: gestern" },
    { id: "l2", title: "Gäste", role: "view", usage: "Noch nie verwendet" },
  ];

  it("lists the links with role badge and usage, and says how many there are", () => {
    render(<SharingInviteLinks links={links} roles={roles} onCreate={async () => true} onCopy={() => {}} onRevoke={() => {}} />);
    const section = screen.getByRole("region", { name: "Aktive Einladungslinks" });
    expect(within(section).getByText("2")).toBeInTheDocument();
    expect(within(section).getByText("3× verwendet")).toHaveAttribute("title", "Zuletzt: gestern");
    expect(within(section).getByText("Seminar").parentElement).toHaveTextContent("Bearbeiten");
  });

  it("says so when there are no links", () => {
    render(<SharingInviteLinks links={[]} roles={roles} onCreate={async () => true} onCopy={() => {}} onRevoke={() => {}} />);
    expect(screen.getByText("Keine Einladungslinks.")).toBeInTheDocument();
  });

  it("copies and withdraws the link that was asked", async () => {
    const onCopy = vi.fn();
    const onRevoke = vi.fn();
    render(<SharingInviteLinks links={links} roles={roles} onCreate={async () => true} onCopy={onCopy} onRevoke={onRevoke} />);
    await userEvent.click(screen.getByRole("button", { name: "Kopieren: Gäste" }));
    expect(onCopy).toHaveBeenCalledWith(links[1]);
    await userEvent.click(screen.getByRole("button", { name: "Aktionen für Seminar" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Link zurückziehen" }));
    expect(onRevoke).toHaveBeenCalledWith(links[0]);
  });

  it("needs a title to create, passes title and role, and clears the form once it was made", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    render(<SharingInviteLinks links={[]} roles={roles} onCreate={onCreate} onCopy={() => {}} onRevoke={() => {}} />);
    const create = screen.getByRole("button", { name: "Erstellen" });
    expect(create).toBeDisabled();
    const title = screen.getByLabelText(/Titel/);
    await userEvent.type(title, "  Workshop ");
    await userEvent.click(create);
    expect(onCreate).toHaveBeenCalledWith("view", "Workshop");
    await waitFor(() => expect(title).toHaveValue(""));
  });

  it("shows the stored role of a link whose role is not offered, not the first role's label", () => {
    render(
      <SharingInviteLinks
        links={[{ id: "z", title: "Alt", role: "gone", usage: "–" }]}
        roles={roles} onCreate={async () => true} onCopy={() => {}} onRevoke={() => {}}
      />,
    );
    expect(screen.getByText("Alt").parentElement).toHaveTextContent("gone");
    expect(screen.getByText("Alt").parentElement).not.toHaveTextContent("Lesen");
  });

  it("cannot create without a role to give", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    render(<SharingInviteLinks links={[]} roles={[]} onCreate={onCreate} onCopy={() => {}} onRevoke={() => {}} />);
    await userEvent.type(screen.getByLabelText(/Titel/), "Workshop");
    expect(screen.getByRole("button", { name: "Erstellen" })).toBeDisabled();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("clears only the title that was sent: text typed while the request runs stays", async () => {
    let finish: (made: boolean) => void = () => {};
    const onCreate = vi.fn(() => new Promise<boolean>((resolve) => { finish = resolve; }));
    render(<SharingInviteLinks links={[]} roles={roles} onCreate={onCreate} onCopy={() => {}} onRevoke={() => {}} />);
    const title = screen.getByLabelText(/Titel/);
    await userEvent.type(title, "Seminar");
    await userEvent.click(screen.getByRole("button", { name: "Erstellen" }));
    await userEvent.clear(title);
    await userEvent.type(title, "Workshop");
    finish(true);
    await waitFor(() => expect(screen.getByRole("button", { name: "Erstellen" })).toBeEnabled());
    expect(title).toHaveValue("Workshop");
  });

  it("keeps the title when the link could not be made", async () => {
    const onCreate = vi.fn().mockResolvedValue(false);
    render(<SharingInviteLinks links={[]} roles={roles} onCreate={onCreate} onCopy={() => {}} onRevoke={() => {}} />);
    const title = screen.getByLabelText(/Titel/);
    await userEvent.type(title, "Workshop");
    await userEvent.click(screen.getByRole("button", { name: "Erstellen" }));
    await waitFor(() => expect(onCreate).toHaveBeenCalled());
    expect(title).toHaveValue("Workshop");
  });
});

function BulkFixture({ onSubmit = () => {}, busy = false }: { onSubmit?: () => void; busy?: boolean }) {
  const [role, setRole] = useState("view");
  const [query, setQuery] = useState("");
  const [names, setNames] = useState<string[]>([]);
  return (
    <>
      <SharingBulkAdd
        id="bulk"
        chips={names.map((n) => ({ key: n, label: n, tone: n === "x" ? "error" : "default", status: n === "x" ? "Unbekannt" : undefined }))}
        query={query}
        onQueryChange={setQuery}
        onCommit={(parts) => setNames((prev) => [...prev, ...parts])}
        onRemoveLast={() => setNames((prev) => prev.slice(0, -1))}
        onRemoveChip={(key) => setNames((prev) => prev.filter((n) => n !== key))}
        onUploadFile={() => {}}
        notice="2 werden vorgemerkt"
        errorNotice="x wurde übersprungen"
        roles={roles}
        role={role}
        onRoleChange={setRole}
        onSubmit={onSubmit}
        busy={busy}
      />
      <button type="submit" form="bulk">Hinzufügen</button>
    </>
  );
}

describe("SharingBulkAdd", () => {
  it("turns committed names into chips that can be removed", async () => {
    render(<BulkFixture />);
    const field = screen.getByRole("combobox", { name: "Benutzernamen" });
    await userEvent.type(field, "ada, grace,");
    const chips = screen.getByRole("list", { name: "Ausgewählte Personen" });
    expect(within(chips).getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "ada entfernen" }));
    expect(within(chips).getAllByRole("listitem")).toHaveLength(1);
  });

  it("says its notices in a status region", () => {
    render(<BulkFixture />);
    const status = screen.getByRole("status");
    expect(within(status).getByText("2 werden vorgemerkt")).toBeInTheDocument();
    expect(within(status).getByText("x wurde übersprungen")).toHaveClass("text-error");
  });

  it("submits through a button outside the form (`form=` id), but not while busy", async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<BulkFixture onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    rerender(<BulkFixture onSubmit={onSubmit} busy />);
    await userEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("hands over the chosen file and lets the same file be chosen again", async () => {
    const onUploadFile = vi.fn();
    render(
      <SharingBulkAdd
        chips={[]} query="" onQueryChange={() => {}} onCommit={() => {}} onRemoveLast={() => {}} onRemoveChip={() => {}}
        onUploadFile={onUploadFile} roles={roles} role="view" onRoleChange={() => {}} onSubmit={() => {}}
      />,
    );
    const file = new File(["a,b"], "namen.csv", { type: "text/csv" });
    const input = screen.getByLabelText("CSV hochladen", { selector: "input" }) as HTMLInputElement;
    // The input is reset after each pick, so choosing the same file twice reports it twice.
    await userEvent.upload(input, file);
    await userEvent.upload(input, file);
    expect(onUploadFile).toHaveBeenCalledTimes(2);
    expect(onUploadFile).toHaveBeenLastCalledWith(file);
  });

  it("offers a role for everyone it adds", async () => {
    render(<BulkFixture />);
    expect(screen.getByRole("combobox", { name: "Rolle" })).toHaveTextContent("Lesen");
  });

  it("takes the suggestion as typed text when the caller gives no handler for it", async () => {
    const onCommit = vi.fn();
    render(
      <SharingBulkAdd
        chips={[]} query="ad" onQueryChange={() => {}} onCommit={onCommit} onRemoveLast={() => {}} onRemoveChip={() => {}}
        onUploadFile={() => {}} roles={roles} role="view" onRoleChange={() => {}} onSubmit={() => {}}
        suggestion={{ username: "ada", name: "Ada Lovelace", initials: "AL", hint: "Tab" }}
      />,
    );
    const field = screen.getByRole("combobox", { name: "Benutzernamen" });
    await userEvent.type(field, "a");
    await userEvent.click(await screen.findByRole("option", { name: /Ada Lovelace/ }));
    expect(onCommit).toHaveBeenCalledWith(["ada"]);
  });

  it("keeps the primitive's spoken status for an error chip without its own", () => {
    render(
      <SharingBulkAdd
        chips={[{ key: "x", label: "x", tone: "error" }]} query="" onQueryChange={() => {}} onCommit={() => {}}
        onRemoveLast={() => {}} onRemoveChip={() => {}} onUploadFile={() => {}} roles={roles} role="view"
        onRoleChange={() => {}} onSubmit={() => {}}
      />,
    );
    expect(within(screen.getByRole("list", { name: "Ausgewählte Personen" })).getByText(/Fehler/)).toBeInTheDocument();
  });
});
