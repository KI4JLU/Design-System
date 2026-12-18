import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import { ArrowUp, Paperclip, SquareSlash } from "lucide-react";
import { expect, fn, waitFor } from "storybook/test";
import { InputGroupAddon } from "./input-group";
import { Kbd } from "./kbd";
import { PromptInputAdaptiveTextarea } from "./prompt-input-adaptive-textarea";
import {
  PromptInput,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputChip,
  PromptInputSubmit,
} from "./prompt-input";
import {
  PromptInputMenu,
  PromptInputMenuAnchor,
  PromptInputMenuContent,
  PromptInputMenuEmpty,
  PromptInputMenuGroup,
  PromptInputMenuItem,
  PromptInputMenuItemDescription,
  PromptInputMenuItemLabel,
} from "./prompt-input-menu";
import { usePromptInputMenu } from "./prompt-input-menu-context";

/**
 * A list from behind the composer while its text keeps the focus: here
 * JustRAG's skill picker. A `/` at the start (or „Skills" in the + menu)
 * opens it, the rest of the word filters (the consumer filters); ↑/↓ move,
 * ↵ or Tab pick, Esc closes. The picked skill becomes a chip
 * (`PromptInputChip`) in the attachment row. The text field stays a textbox
 * and names the highlighted option with `aria-activedescendant`.
 */
const meta = {
  title: "Components/AI/PromptInputMenu",
  component: PromptInputMenu,
  parameters: { layout: "padded" },
  args: { open: false, onOpenChange: fn() },
} satisfies Meta<typeof PromptInputMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const SKILLS = [
  { command: "deep-research", description: "Recherche über viele Quellen, mit Bericht und Belegen", group: "Plattform" },
  { command: "docx", description: "Word-Dokumente erstellen und überarbeiten", group: "Plattform" },
  { command: "pdf", description: "PDFs lesen, zusammenführen und ausfüllen", group: "Plattform" },
  { command: "pptx", description: "Präsentationen aus Notizen oder Dokumenten", group: "Plattform" },
  { command: "xlsx", description: "Tabellen erstellen, bereinigen und auswerten", group: "Plattform" },
  { command: "fristen", description: "Fristen und Termine aus Prüfungsordnungen", group: "Plugin · Studienbüro" },
  { command: "modulhandbuch", description: "Module, Credits und Voraussetzungen nachschlagen", group: "Plugin · Studienbüro" },
  { command: "literaturliste", description: "Literaturangaben prüfen und einheitlich formatieren", group: "Plugin · Bibliothek" },
];

function Field({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const menu = usePromptInputMenu();
  return (
    <PromptInputAdaptiveTextarea
      aria-label="Nachricht"
      className="px-4 text-base leading-normal"
      placeholder="Atlas fragen"
      rows={1}
      value={value}
      onChange={e => onChange(e.target.value)}
      onKeyDown={menu.onKeyDown}
      inlineLeft={72}
      inlineRight={64}
      laneHeight={48}
      maxHeight={240}
      {...menu.inputProps}
    />
  );
}

function SkillComposer({ onPick }: { onPick: (command: string) => void }) {
  const [text, setText] = useState("");
  const [skill, setSkill] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [forced, setForced] = useState(false);
  const typed = /^\/\S*$/.test(text) ? text.slice(1).toLowerCase() : null;
  const open = forced || (typed !== null && !closed);
  const query = typed ?? "";
  const matches = useMemo(
    () => SKILLS.filter(s => !query || s.command.includes(query) || s.description.toLowerCase().includes(query)),
    [query],
  );
  const groups = [...new Set(matches.map(s => s.group))];
  const pick = (command: string) => {
    setSkill(command);
    setText(typed !== null ? "" : text);
    setForced(false);
    onPick(command);
  };
  return (
    <div className="mx-auto max-w-3xl pt-96">
      <PromptInputMenu open={open} onOpenChange={o => { if (!o) { setClosed(true); setForced(false); } }}>
        <PromptInputMenuContent label="Skills">
          {groups.map(group => (
            <PromptInputMenuGroup key={group} heading={group}>
              {matches.filter(s => s.group === group).map(s => (
                <PromptInputMenuItem key={s.command} value={s.command} onSelect={() => pick(s.command)}>
                  <PromptInputMenuItemLabel>/{s.command}</PromptInputMenuItemLabel>
                  <PromptInputMenuItemDescription>{s.description}</PromptInputMenuItemDescription>
                </PromptInputMenuItem>
              ))}
            </PromptInputMenuGroup>
          ))}
          <PromptInputMenuEmpty>Kein Skill passt zu „{query}“.</PromptInputMenuEmpty>
        </PromptInputMenuContent>
        <PromptInputMenuAnchor>
          <PromptInput onSubmit={() => { setText(""); setSkill(null); }}>
            <PromptInputAttachments
              leading={skill && (
                <PromptInputChip icon={<SquareSlash />} label={skill} removeLabel={`Skill ${skill} entfernen`} onRemove={() => setSkill(null)} />
              )}
            >
              {file => <PromptInputAttachment data={file} />}
            </PromptInputAttachments>
            <InputGroupAddon align="inline-start" className="absolute bottom-1 left-3 p-0">
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger className="size-10" aria-label="Anhängen" />
                <PromptInputActionMenuContent align="start">
                  <PromptInputActionMenuItem><Paperclip aria-hidden="true" />Fotos oder Dateien hinzufügen</PromptInputActionMenuItem>
                  <PromptInputActionMenuItem onSelect={() => { setClosed(false); setForced(true); }}>
                    <SquareSlash aria-hidden="true" /><span className="flex-1">Skills</span><Kbd>/</Kbd>
                  </PromptInputActionMenuItem>
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
            </InputGroupAddon>
            <Field value={text} onChange={v => { setText(v); setClosed(false); }} />
            <InputGroupAddon align="inline-end" className="absolute right-3 bottom-1 gap-1 p-0">
              <PromptInputSubmit className="size-10" aria-label="Senden" disabled={!text.trim() && !skill}>
                <ArrowUp aria-hidden="true" />
              </PromptInputSubmit>
            </InputGroupAddon>
          </PromptInput>
        </PromptInputMenuAnchor>
      </PromptInputMenu>
    </div>
  );
}

/**
 * **SkillPicker**: `/` opens the list behind the composer, typing filters,
 * the keys move and pick while the text keeps the focus; the pick is a chip.
 *
 * `play` (Chromium), oracles in brackets:
 * 1. `/` opens the list, the first option is active [listbox; the field's
 *    `aria-activedescendant` = that option's id];
 * 2. the list is a tray behind the frame: narrower than it, its lower edge
 *    under the frame's top [bounding boxes];
 * 3. ↓ moves the highlight [`aria-selected`, `aria-activedescendant`];
 * 4. typing filters, ↵ picks [`onPick` with the command; the list is gone;
 *    the field is empty and still focused; the chip is there];
 * 5. Esc closes without picking [no listbox; `onPick` not called again].
 */
export const SkillPicker: Story = {
  args: { onPick: fn() } as never,
  render: (args) => <SkillComposer onPick={(args as unknown as { onPick: (c: string) => void }).onPick} />,
  play: async ({ args, canvas, userEvent }) => {
    const onPick = (args as unknown as { onPick: ReturnType<typeof fn> }).onPick;
    const field = canvas.getByRole("textbox", { name: "Nachricht" });
    await userEvent.click(field);
    await userEvent.keyboard("/");
    const list = await canvas.findByRole("listbox", { name: "Skills" });
    const options = () => Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
    await waitFor(() => expect(field).toHaveAttribute("aria-activedescendant", options()[0].id));

    const tray = list.closest<HTMLElement>("[data-slot=prompt-input-menu-content]")!.getBoundingClientRect();
    const frame = field.closest<HTMLElement>("[data-slot=input-group]")!.getBoundingClientRect();
    await expect(tray.left).toBeGreaterThan(frame.left);
    await expect(tray.right).toBeLessThan(frame.right);
    await expect(tray.bottom).toBeGreaterThan(frame.top);

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(options()[1]).toHaveAttribute("aria-selected", "true"));
    await expect(field).toHaveAttribute("aria-activedescendant", options()[1].id);

    await userEvent.keyboard("frist");
    await waitFor(() => expect(options()).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await expect(onPick).toHaveBeenCalledWith("fristen");
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
    await expect(field).toHaveValue("");
    await expect(field).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Skill fristen entfernen" })).toBeInTheDocument();

    await userEvent.keyboard("/");
    await canvas.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
    await expect(onPick).toHaveBeenCalledTimes(1);
  },
};
