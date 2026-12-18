import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/no-page-header-actions`: a page's controls go into a
 * `PageToolbar`, never beside the title. Oracle: the shipped plugin, run by ESLint itself.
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
        rules: { "design-system/no-page-header-actions": "error" },
        languageOptions: { sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "page.jsx" },
  );
}

describe("no-page-header-actions", () => {
  it.each([
    'import { PageHeader } from "@ki4jlu/design-system";\n<PageHeader title="Dateien" actions={<Button>Hochladen</Button>} />',
    'import { PageHeader } from "@ki4jlu/design-system";\n<PageHeader title="Dateien" actions={null} />',
    'import { PageHeader as Header } from "@ki4jlu/design-system";\n<Header title="Dateien" actions={x} />',
    'import * as DS from "@ki4jlu/design-system";\n<DS.PageHeader title="Dateien" actions={x} />',
    '<PageHeader title="Dateien" actions={x} />;\nimport { PageHeader } from "@ki4jlu/design-system";',
  ])("flags %s", async (code) => {
    const messages = await lint(code);
    expect(messages.map((m) => m.ruleId)).toEqual(["design-system/no-page-header-actions"]);
    expect(messages.map((m) => m.message.endsWith(" [PAG-01]"))).toEqual([true]);
  });

  it.each([
    'import { PageHeader } from "@ki4jlu/design-system";\n<PageHeader title="Dateien" description="Alle Dateien" />',
    'import { PageToolbar } from "@ki4jlu/design-system";\n<PageToolbar actions={<Button>Hochladen</Button>} />',
    'import { PageHeader } from "./local";\n<PageHeader title="Dateien" actions={x} />',
    'import { PageHeader } from "./page-header";\n<PageHeader title="Dateien" actions={x} />',
    'import { PageHeader as Header } from "@ki4jlu/design-system";\nfunction Panel({ Header }) { return <Header actions={x} />; }',
    '<PageHeader title="Dateien" actions={x} />',
    'import * as DS from "@ki4jlu/design-system";\n<DS.SectionHeader actions={x} />',
  ])("allows %s", async (code) => {
    expect(await lint(code)).toEqual([]);
  });
});
