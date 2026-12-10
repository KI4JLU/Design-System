import * as React from "react";
import { Clock, Copy, Crown, Link2, Loader2, Plus, Trash2, type LucideIcon } from "lucide-react";
import { cn } from "../lib/utils";
import { ActionMenu, type ActionMenuItem } from "./action-menu";
import { Avatar } from "./avatar";
import { Badge, type BadgeProps } from "./badge";
import { Button } from "./button";
import { ComboboxItem, ComboboxList } from "./combobox";
import { Empty, EmptyDescription, EmptyHeader } from "./empty";
import { Input } from "./input";
import { Label } from "./label";
import { PersonList, PersonRow } from "./person-list";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Spinner } from "./spinner";
import { TokenInput, TokenInputChip, type TokenInputChipTone } from "./token-input";

/*
 * The people of a thing that is shared (a topic, a glossary, a folder): the members with a
 * role, names that have no account yet, invite links, and adding people by name. Everything
 * here is presentation: the app brings the data, the texts and the requests, so a topic and a
 * glossary use the same pieces. Titles are `h3`s (the window's own title is the `h2`).
 */

/** One role a person can be given. The owner is no role here: ownership moves only by a hand-over. */
export interface SharingRole {
  value: string;
  label: string;
  /** Shown before the label on an invite link's badge. */
  icon?: LucideIcon;
  /** Badge tone on an invite link. */
  tone?: BadgeProps["tone"];
}

const sectionTitleClassName = "m-0 text-base font-semibold text-on-surface";
const listClassName =
  "m-0 flex list-none flex-col divide-y divide-outline-variant overflow-y-auto rounded-xl border border-outline-variant p-0";

/* ------------------------------------------------------------------ SharingRoleSelect */

export interface SharingRoleSelectProps {
  roles: readonly SharingRole[];
  value: string;
  onValueChange: (role: string) => void;
  /** The accessible name; the trigger shows only the chosen role. */
  label: string;
  /** For a visible `<Label htmlFor>`. */
  id?: string;
  /** Full width of its column (up to 20rem) instead of the compact row width. */
  wide?: boolean;
  disabled?: boolean;
  className?: string;
}

/** The role picker: one `Select` over the roles a person can be given. */
const SharingRoleSelect = React.forwardRef<HTMLButtonElement, SharingRoleSelectProps>(
  ({ roles, value, onValueChange, label, id, wide, disabled, className }, ref) => (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger
        ref={ref}
        id={id}
        data-slot="sharing-role-select"
        aria-label={label}
        className={cn(wide ? "w-full max-w-xs" : "w-36 shrink-0", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {roles.map((role) => (
          <SelectItem key={role.value} value={role.value}>
            {role.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
);
SharingRoleSelect.displayName = "SharingRoleSelect";

/* ------------------------------------------------------------------ SharingMembers */

/** One person holding a role. */
export interface SharingMember {
  id: string;
  /** The name shown, e.g. „Ada Lovelace". */
  name: string;
  username: string;
  initials: string;
  role: string;
}

export interface SharingMembersLabels {
  /** The section's title. */
  heading: string;
  /** The owner's badge. */
  owner: string;
  /** The owner badge's tooltip. */
  ownerTitle: string;
  /** Name of a member's role picker. */
  selectRole: (username: string) => string;
  /** Name of a member's actions menu. */
  actions: (username: string) => string;
  /** Name of the spinner while the list loads. */
  loading: string;
}

const DEFAULT_MEMBERS_LABELS: SharingMembersLabels = {
  heading: "Alle Mitglieder",
  owner: "Eigentümer",
  ownerTitle: "Eigentümer",
  selectRole: (username) => `Rolle: @${username}`,
  actions: (username) => `Aktionen für @${username}`,
  loading: "Lädt …",
};

export interface SharingMembersProps extends Omit<React.ComponentProps<"section">, "children"> {
  members: readonly SharingMember[];
  /** The roles a person can be given (not the owner's). */
  roles: readonly SharingRole[];
  /** The role that moves only by a hand-over: its row shows a badge instead of a picker. */
  ownerRole: string;
  loading?: boolean;
  /** The role a row shows: the stored one, or an unsaved draft of it. */
  roleOf?: (member: SharingMember) => string;
  onRoleChange: (member: SharingMember, role: string) => void;
  /** What a row's menu offers (hand over ownership, remove). */
  actionsOf: (member: SharingMember) => ActionMenuItem[];
  /** German defaults. */
  labels?: Partial<SharingMembersLabels>;
}

/**
 * Everyone holding a role: the owner as a badge, everyone else with a role picker and an actions
 * menu. A long list scrolls inside 20rem.
 */
const SharingMembers = React.forwardRef<HTMLElement, SharingMembersProps>(
  ({ members, roles, ownerRole, loading = false, roleOf, onRoleChange, actionsOf, labels, className, ...props }, ref) => {
    const words = { ...DEFAULT_MEMBERS_LABELS, ...labels };
    const headingId = React.useId();
    return (
      <section
        ref={ref}
        data-slot="sharing-members"
        aria-labelledby={headingId}
        className={cn("flex flex-col gap-stack-sm", className)}
        {...props}
      >
        <div className="flex items-center gap-2">
          <h3 id={headingId} className={sectionTitleClassName}>
            {words.heading}
          </h3>
          <Badge>{members.length}</Badge>
          {loading && <Spinner size="sm" label={words.loading} />}
        </div>
        {members.length > 0 && (
          <PersonList className="max-h-80 overflow-y-auto">
            {members.map((member) => (
              <PersonRow
                key={member.id}
                data-testid={`member-row-${member.id}`}
                name={member.name}
                username={member.username}
                initials={member.initials}
              >
                {member.role === ownerRole ? (
                  <Badge tone="warning" title={words.ownerTitle}>
                    <Crown className="size-3" aria-hidden="true" />
                    {words.owner}
                  </Badge>
                ) : (
                  <>
                    <SharingRoleSelect
                      roles={roles}
                      value={roleOf ? roleOf(member) : member.role}
                      onValueChange={(role) => onRoleChange(member, role)}
                      label={words.selectRole(member.username)}
                    />
                    <ActionMenu label={words.actions(member.username)} actions={actionsOf(member)} align="end" />
                  </>
                )}
              </PersonRow>
            ))}
          </PersonList>
        )}
      </section>
    );
  },
);
SharingMembers.displayName = "SharingMembers";

/* ------------------------------------------------------------------ SharingPending */

/** A name without an account yet, waiting for its first login. */
export interface SharingPendingInvite {
  username: string;
  role: string;
}

export interface SharingPendingLabels {
  heading: string;
  hint: string;
  /** Name (and tooltip) of one invite's withdraw button. */
  revoke: (username: string) => string;
}

const DEFAULT_PENDING_LABELS: SharingPendingLabels = {
  heading: "Ausstehende Einladungen",
  hint: "Diese Personen haben noch kein Konto. Sie erhalten die Rolle bei ihrer ersten Anmeldung.",
  revoke: (username) => `Einladung für @${username} zurückziehen`,
};

export interface SharingPendingProps extends Omit<React.ComponentProps<"section">, "children"> {
  pending: readonly SharingPendingInvite[];
  roles: readonly SharingRole[];
  onRevoke: (username: string) => void;
  /** German defaults. */
  labels?: Partial<SharingPendingLabels>;
}

/** Names without an account yet, each with its role and a button to withdraw it. Empty: nothing renders. */
const SharingPending = React.forwardRef<HTMLElement, SharingPendingProps>(
  ({ pending, roles, onRevoke, labels, className, ...props }, ref) => {
    const words = { ...DEFAULT_PENDING_LABELS, ...labels };
    if (pending.length === 0) return null;
    return (
      <section ref={ref} data-slot="sharing-pending" className={cn("flex flex-col gap-stack-sm", className)} {...props}>
        <h3 className={sectionTitleClassName}>{words.heading}</h3>
        <p className="m-0 text-sm text-on-surface-variant">{words.hint}</p>
        <ul className={cn(listClassName, "max-h-48")}>
          {pending.map((invite) => (
            <li
              key={invite.username}
              data-testid={`pending-row-${invite.username}`}
              className="flex items-center gap-3 px-4 py-2"
            >
              <Clock className="size-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-on-surface">@{invite.username}</span>
              <span className="shrink-0 text-sm text-on-surface-variant">
                {roles.find((role) => role.value === invite.role)?.label ?? invite.role}
              </span>
              <Button
                type="button"
                variant="ghost-destructive"
                size="icon"
                onClick={() => onRevoke(invite.username)}
                aria-label={words.revoke(invite.username)}
                title={words.revoke(invite.username)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    );
  },
);
SharingPending.displayName = "SharingPending";

/* ------------------------------------------------------------------ SharingInviteLinks */

/** An invite link as the list shows it. */
export interface SharingInviteLink {
  id: string;
  /** Its name; the app says what an unnamed one is called. */
  title: string;
  role: string;
  /** How often it was used, as a sentence („Noch nie verwendet“, „3× verwendet“). */
  usage: string;
  /** Tooltip of the usage line, e.g. when it was last used. */
  usageTitle?: string;
}

export interface SharingInviteLinksLabels {
  newLink: string;
  titleField: string;
  titlePlaceholder: string;
  roleField: string;
  create: string;
  roleHint: string;
  activeHeading: string;
  empty: string;
  copy: string;
  /** Name of one link's copy button. */
  copyLink: (title: string) => string;
  /** Name of one link's actions menu. */
  linkActions: (title: string) => string;
  revoke: string;
}

const DEFAULT_INVITE_LINKS_LABELS: SharingInviteLinksLabels = {
  newLink: "Neuer Einladungslink",
  titleField: "Titel",
  titlePlaceholder: "z. B. Seminar Sommer",
  roleField: "Rolle",
  create: "Erstellen",
  roleHint: "Wer den Link öffnet und beitritt, erhält diese Rolle.",
  activeHeading: "Aktive Einladungslinks",
  empty: "Keine Einladungslinks.",
  copy: "Kopieren",
  copyLink: (title) => `Kopieren: ${title}`,
  linkActions: (title) => `Aktionen für ${title}`,
  revoke: "Link zurückziehen",
};

export interface SharingInviteLinksProps extends Omit<React.ComponentProps<"div">, "children" | "onCopy"> {
  links: readonly SharingInviteLink[];
  roles: readonly SharingRole[];
  /** Makes a link with the chosen role and title; resolves `true` when it was made (the form is then cleared). */
  onCreate: (role: string, title: string) => Promise<boolean>;
  onCopy: (link: SharingInviteLink) => void;
  onRevoke: (link: SharingInviteLink) => void;
  /** German defaults. */
  labels?: Partial<SharingInviteLinksLabels>;
}

/**
 * A form for a new invite link (a title and the role it grants) and the active links with their
 * use, a copy button and a withdraw action.
 */
const SharingInviteLinks = React.forwardRef<HTMLDivElement, SharingInviteLinksProps>(
  ({ links, roles, onCreate, onCopy, onRevoke, labels, className, ...props }, ref) => {
    const words = { ...DEFAULT_INVITE_LINKS_LABELS, ...labels };
    const [title, setTitle] = React.useState("");
    const [chosen, setRole] = React.useState(roles[0]?.value ?? "");
    // A role that left `roles` since it was picked does not count: the first one stands in.
    const role = roles.some((r) => r.value === chosen) ? chosen : (roles[0]?.value ?? "");
    const [creating, setCreating] = React.useState(false);
    const titleId = React.useId();
    const roleId = React.useId();
    const headingId = React.useId();

    const create = async () => {
      const submitted = title.trim();
      if (!submitted || !role) return;
      setCreating(true);
      try {
        // Only the draft that was sent is cleared: what is typed while the request runs stays.
        if (await onCreate(role, submitted)) setTitle((current) => (current.trim() === submitted ? "" : current));
      } finally {
        setCreating(false);
      }
    };

    return (
      <div ref={ref} data-slot="sharing-invite-links" className={cn("flex flex-col gap-stack-md", className)} {...props}>
        <form
          className="flex flex-col gap-stack-sm"
          onSubmit={(event) => {
            event.preventDefault();
            void create();
          }}
        >
          <h3 className={sectionTitleClassName}>{words.newLink}</h3>
          <div className="flex items-end gap-stack-sm">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Label htmlFor={titleId}>
                {words.titleField} <span aria-hidden="true" className="text-error">*</span>
              </Label>
              <Input
                id={titleId}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                required
                placeholder={words.titlePlaceholder}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor={roleId}>
                {words.roleField} <span aria-hidden="true" className="text-error">*</span>
              </Label>
              <SharingRoleSelect roles={roles} id={roleId} value={role} onValueChange={setRole} label={words.roleField} />
            </div>
            <Button type="submit" size="field" disabled={creating || !title.trim() || !role}>
              {creating ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              {words.create}
            </Button>
          </div>
          <p className="m-0 text-sm text-on-surface-variant">{words.roleHint}</p>
        </form>

        <section aria-labelledby={headingId} className="flex flex-col gap-stack-sm">
          <div className="flex items-center gap-2">
            <h3 id={headingId} className={sectionTitleClassName}>
              {words.activeHeading}
            </h3>
            <Badge>{links.length}</Badge>
          </div>
          {links.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyDescription>{words.empty}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className={cn(listClassName, "max-h-72")}>
              {links.map((link) => {
                const def = roles.find((r) => r.value === link.role);
                const Icon = def?.icon;
                return (
                  <li key={link.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-on-surface-variant">
                      <Link2 className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-medium text-on-surface">{link.title}</span>
                        <Badge tone={def?.tone}>
                          {Icon && <Icon className="size-3" aria-hidden="true" />}
                          {def?.label ?? link.role}
                        </Badge>
                      </div>
                      <div className="text-sm text-on-surface-variant" title={link.usageTitle}>
                        {link.usage}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onCopy(link)}
                      aria-label={words.copyLink(link.title)}
                    >
                      <Copy className="size-4" aria-hidden="true" />
                      {words.copy}
                    </Button>
                    <ActionMenu
                      label={words.linkActions(link.title)}
                      align="end"
                      actions={[
                        {
                          label: words.revoke,
                          icon: <Trash2 className="size-4" aria-hidden="true" />,
                          destructive: true,
                          onSelect: () => onRevoke(link),
                        },
                      ]}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    );
  },
);
SharingInviteLinks.displayName = "SharingInviteLinks";

/* ------------------------------------------------------------------ SharingBulkAdd */

/** A name collected for adding, as a chip. */
export interface SharingBulkChip {
  key: string;
  label: string;
  /** Initials of a found person (an avatar); without them nothing shows before the label. */
  initials?: string;
  /** While the name is looked up, a spinner shows instead of the avatar. */
  resolving?: boolean;
  tone?: TokenInputChipTone;
  /** Said by the chip when its tone is a warning or an error. */
  status?: string;
}

/** The suggestion under the field: the person the typed text points at. */
export interface SharingBulkSuggestion {
  username: string;
  name: string;
  initials: string;
  /** Right-aligned hint („Tab zum Hinzufügen“, „Bereits Mitglied“). */
  hint: string;
}

export interface SharingBulkAddLabels {
  usernames: string;
  usernamesHint: string;
  placeholder: string;
  /** Name of the chip list. */
  chips: string;
  uploadCsv: string;
  /** Name of a chip's remove button. */
  removeChip: (label: string) => string;
  roleField: string;
  suggestions: string;
}

const DEFAULT_BULK_LABELS: SharingBulkAddLabels = {
  usernames: "Benutzernamen",
  usernamesHint: "Einen Namen pro Eintrag, mit Komma oder Zeilenumbruch getrennt.",
  placeholder: "Benutzername",
  chips: "Ausgewählte Personen",
  uploadCsv: "CSV hochladen",
  removeChip: (label) => `${label} entfernen`,
  roleField: "Rolle",
  suggestions: "Benutzernamen",
};

export interface SharingBulkAddProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "children"> {
  chips: readonly SharingBulkChip[];
  /** The text being typed. */
  query: string;
  onQueryChange: (query: string) => void;
  /** Typed text was committed (Enter, Tab, comma, paste): the parts, trimmed. */
  onCommit: (names: string[]) => void;
  onRemoveLast: () => void;
  onRemoveChip: (key: string) => void;
  suggestion?: SharingBulkSuggestion | null;
  /** The suggestion was chosen. Without it the suggestion's username is committed like typed text. */
  onSelectSuggestion?: (suggestion: SharingBulkSuggestion) => void;
  /** A CSV or text file of names was chosen. */
  onUploadFile: (file: File | undefined) => void;
  /** Said politely below the field, e.g. names that become pending invites. */
  notice?: string;
  /** Said as an error below the field, e.g. names that were skipped. */
  errorNotice?: string;
  roles: readonly SharingRole[];
  role: string;
  onRoleChange: (role: string) => void;
  /** Called on submit, unless a name is still being looked up. */
  onSubmit: () => void;
  /** Whether a name is still being looked up: submitting waits. */
  busy?: boolean;
  /** German defaults. */
  labels?: Partial<SharingBulkAddLabels>;
}

/**
 * Adding people by name: a token field that shows every name as a chip, a CSV import and the role
 * they get. Looking names up is the app's. Its submit button belongs to the caller (`form={id}`),
 * which lets it sit in a dialog footer.
 */
const SharingBulkAdd = React.forwardRef<HTMLFormElement, SharingBulkAddProps>(
  (
    {
      chips, query, onQueryChange, onCommit, onRemoveLast, onRemoveChip, suggestion, onSelectSuggestion, onUploadFile,
      notice, errorNotice, roles, role, onRoleChange, onSubmit, busy = false, labels, className, ...props
    },
    ref,
  ) => {
    const words = { ...DEFAULT_BULK_LABELS, ...labels };
    const [open, setOpen] = React.useState(false);
    const usernamesId = React.useId();
    const hintId = React.useId();
    const roleId = React.useId();
    const fileRef = React.useRef<HTMLInputElement>(null);
    return (
      <form
        ref={ref}
        data-slot="sharing-bulk-add"
        className={cn("flex flex-col gap-stack-md", className)}
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy) onSubmit();
        }}
        {...props}
      >
        <div className="flex flex-col gap-stack-sm">
          <div className="flex items-center justify-between gap-stack-sm">
            <Label id={usernamesId}>{words.usernames}</Label>
            <Button type="button" variant="link" size="sm" onClick={() => fileRef.current?.click()}>
              {words.uploadCsv}
            </Button>
            <Input
              ref={fileRef}
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              hidden
              aria-label={words.uploadCsv}
              onChange={(event) => {
                onUploadFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>
          <p id={hintId} className="m-0 text-sm text-on-surface-variant">
            {words.usernamesHint}
          </p>
          <TokenInput
            shouldFilter={false}
            open={open && !!suggestion}
            onOpenChange={setOpen}
            aria-labelledby={usernamesId}
            aria-describedby={hintId}
            chipsLabel={words.chips}
            placeholder={chips.length === 0 ? words.placeholder : undefined}
            autoComplete="off"
            value={query}
            onValueChange={onQueryChange}
            onCommit={onCommit}
            onRemoveLast={onRemoveLast}
            suggestions={
              <ComboboxList label={words.suggestions}>
                {suggestion && (
                  <ComboboxItem value={suggestion.username} onSelect={() => (onSelectSuggestion ? onSelectSuggestion(suggestion) : onCommit([suggestion.username]))}>
                    <Avatar size="xs" initials={suggestion.initials} />
                    <span className="min-w-0">
                      <span className="block truncate">{suggestion.name}</span>
                      <span className="block truncate text-sm text-on-surface-variant">@{suggestion.username}</span>
                    </span>
                    <span aria-hidden="true" className="ml-auto shrink-0 text-xs text-primary">
                      {suggestion.hint}
                    </span>
                  </ComboboxItem>
                )}
              </ComboboxList>
            }
          >
            {chips.map((chip) => (
              <TokenInputChip
                key={chip.key}
                label={chip.label}
                tone={chip.tone ?? "default"}
                leading={
                  chip.resolving ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : chip.initials ? (
                    <Avatar size="xs" initials={chip.initials} />
                  ) : undefined
                }
                labels={{
                  remove: words.removeChip,
                  ...(chip.status ? { warning: chip.status, error: chip.status } : {}),
                }}
                onRemove={() => onRemoveChip(chip.key)}
              />
            ))}
          </TokenInput>
          <div role="status" className="flex flex-col gap-1 text-sm">
            {notice && <p className="m-0 text-on-surface-variant">{notice}</p>}
            {errorNotice && <p className="m-0 text-error">{errorNotice}</p>}
          </div>
        </div>
        <div className="flex flex-col gap-stack-sm">
          <Label htmlFor={roleId}>{words.roleField}</Label>
          <SharingRoleSelect roles={roles} id={roleId} value={role} onValueChange={onRoleChange} label={words.roleField} wide />
        </div>
      </form>
    );
  },
);
SharingBulkAdd.displayName = "SharingBulkAdd";

export { SharingBulkAdd, SharingInviteLinks, SharingMembers, SharingPending, SharingRoleSelect };
