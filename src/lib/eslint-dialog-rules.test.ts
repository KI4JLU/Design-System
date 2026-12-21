import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/dialog-actions-in-footer` (DLG-01) and
 * `design-system/dialog-header-content` (DLG-02). Oracle: the shipped plugin,
 * run by ESLint itself.
 */

const pluginUrl = pathToFileURL(resolve("eslint-plugin/index.js")).href;

async function lint(code: string) {
  const plugin = (await import(/* @vite-ignore */ pluginUrl)).default;
  return new Linter().verify(
    code,
    [
      {
        files: ["**/*.jsx"],
        plugins: { "design-system": plugin },
        rules: {
          "design-system/dialog-actions-in-footer": "error",
          "design-system/dialog-header-content": "error",
        },
        languageOptions: { sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "dialog.jsx" },
  );
}

const IMPORTS =
  'import { Button, IconAction, ActionMenu, DialogContent, Badge, DialogHeader, DialogEyebrow, DialogTitle, DialogDescription, DialogFooter, DialogToolbar, DialogClose, BreadcrumbBack } from "@ki4jlu/design-system";\n';

describe("dialog-actions-in-footer", () => {
  it.each([
    ["<DialogHeader><DialogTitle>Mitglieder</DialogTitle><Button>Hinzufügen</Button></DialogHeader>", "<Button>", "DialogHeader"],
    ['<DialogHeader><div className="flex"><DialogTitle>T</DialogTitle><Button>Hinzufügen</Button></div></DialogHeader>', "<Button>", "DialogHeader"],
    ["<DialogHeader><DialogClose asChild><Button>Fertig</Button></DialogClose></DialogHeader>", "<Button>", "DialogHeader"],
    ['<DialogEyebrow><Badge>Neu</Badge><IconAction label="Teilen" /></DialogEyebrow>', "<IconAction>", "DialogEyebrow"],
    ["<DialogEyebrow><DialogToolbar actions={<Button>Sync</Button>} /></DialogEyebrow>", "<Button>", "DialogEyebrow"],
    ["<DialogHeader>{open && <ActionMenu actions={[]} />}</DialogHeader>", "<ActionMenu>", "DialogHeader"],
    ["<DialogHeader><button>x</button></DialogHeader>", "<button>", "DialogHeader"],
    ['<DialogHeader><Button asChild><button>x</button></Button></DialogHeader>', "<Button>", "DialogHeader"],
  ])("flags %s", async (jsx, action, part) => {
    const messages = (await lint(IMPORTS + jsx)).filter((m) => m.ruleId === "design-system/dialog-actions-in-footer");
    expect(messages.map((m) => m.message)).toEqual([
      `${action} in <${part}>: a dialog's actions go in its <DialogFooter>, or in a <DialogToolbar> under the header when they act on what it shows. [DLG-01]`,
    ]);
  });

  it.each([
    ['<DialogContent><div className="flex"><DialogHeader><DialogTitle>Mitglieder</DialogTitle></DialogHeader><Button>Hinzufügen</Button></div></DialogContent>', "<Button>"],
    ['<div className="flex">{x && <IconAction label="Teilen" />}<DialogHeader><DialogTitle>T</DialogTitle></DialogHeader></div>', "<IconAction>"],
  ])("flags an action beside the header: %s", async (jsx, action) => {
    const messages = (await lint(IMPORTS + jsx)).filter((m) => m.ruleId === "design-system/dialog-actions-in-footer");
    expect(messages.map((m) => m.message)).toEqual([
      `${action} in a row with the <DialogHeader>: a dialog's actions go in its <DialogFooter>, or in a <DialogToolbar> under the header when they act on what it shows. [DLG-01]`,
    ]);
  });

  it.each([
    "<DialogContent><DialogHeader><DialogTitle>T</DialogTitle></DialogHeader><Button>Im Inhalt</Button><DialogFooter><Button>OK</Button></DialogFooter></DialogContent>",
    "<DialogFooter><DialogClose asChild><Button>Abbrechen</Button></DialogClose><Button>Speichern</Button></DialogFooter>",
    "<DialogHeader><DialogTitle>T</DialogTitle></DialogHeader>",
    '<div><DialogHeader><DialogTitle>T</DialogTitle></DialogHeader><DialogToolbar actions={<Button>Sync now</Button>} iconActions={<IconAction label="Rename" />}>Last synced</DialogToolbar></div>',
    // Not the design system's: a local DialogHeader, or a name that shadows the import.
    'import { DialogHeader as Head } from "./local";\n<Head><Button>x</Button></Head>',
    "function Panel({ DialogHeader }) { return <DialogHeader><Button>x</Button></DialogHeader>; }",
  ])("allows %s", async (jsx) => {
    expect((await lint(IMPORTS + jsx)).filter((m) => m.ruleId === "design-system/dialog-actions-in-footer")).toEqual([]);
  });
});

describe("dialog-header-content", () => {
  it.each([
    ["<DialogHeader><DialogTitle>T</DialogTitle><Badge>Neu</Badge></DialogHeader>", "<Badge> in <DialogHeader>"],
    ["<DialogHeader><DialogTitle>T</DialogTitle><input /></DialogHeader>", "<input> in <DialogHeader>"],
    ['<DialogHeader><div className="flex"><DialogTitle>T</DialogTitle></div></DialogHeader>', "<div> in <DialogHeader>"],
    ["<DialogHeader>{ok ? <DialogTitle>T</DialogTitle> : <p>Fehler</p>}</DialogHeader>", "<p> in <DialogHeader>"],
    ["<DialogHeader><><DialogTitle>T</DialogTitle><span /></></DialogHeader>", "<span> in <DialogHeader>"],
    ["<DialogHeader>Mitglieder</DialogHeader>", "Bare text in <DialogHeader>"],
    ["<DialogHeader>{'Mitglieder'}</DialogHeader>", "Bare text in <DialogHeader>"],
    ["<DialogHeader>{ok ? <DialogTitle>T</DialogTitle> : `Fehler`}</DialogHeader>", "Bare text in <DialogHeader>"],
  ])("flags %s", async (jsx, start) => {
    const messages = (await lint(IMPORTS + jsx)).filter((m) => m.ruleId === "design-system/dialog-header-content");
    expect(messages).toHaveLength(1);
    expect(messages[0].message.startsWith(start)).toBe(true);
    expect(messages[0].message.endsWith("[DLG-02]")).toBe(true);
  });

  it.each([
    "<DialogHeader><DialogEyebrow><Badge>Neu</Badge></DialogEyebrow><DialogTitle>T</DialogTitle><DialogDescription>D</DialogDescription></DialogHeader>",
    '<DialogHeader><BreadcrumbBack trail={["A"]} onClick={back} /><DialogTitle>T</DialogTitle></DialogHeader>',
    "<DialogHeader>\n  <DialogTitle>T</DialogTitle>\n  {hint && <DialogDescription>{hint}</DialogDescription>}\n  {extra}\n</DialogHeader>",
    // Actions are DLG-01's.
    "<DialogHeader><DialogTitle>T</DialogTitle><Button>x</Button></DialogHeader>",
  ])("allows %s", async (jsx) => {
    expect((await lint(IMPORTS + jsx)).filter((m) => m.ruleId === "design-system/dialog-header-content")).toEqual([]);
  });
});
