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
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "page.jsx" },
  );
}

describe("no-page-header-actions", () => {
  it.each([
    '<PageHeader title="Dateien" actions={<Button>Hochladen</Button>} />',
    '<PageHeader title="Dateien" actions={null} />',
  ])("flags %s", async (code) => {
    const messages = await lint(code);
    expect(messages.map((m) => m.ruleId)).toEqual(["design-system/no-page-header-actions"]);
  });

  it.each([
    '<PageHeader title="Dateien" description="Alle Dateien" />',
    '<PageToolbar actions={<Button>Hochladen</Button>} />',
    '<SectionHeader actions={<Button>Neu</Button>} />',
  ])("allows %s", async (code) => {
    expect(await lint(code)).toEqual([]);
  });
});
