import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/no-deprecated`: a consumer hears about a deprecated export or
 * prop where it uses it, with the replacement and the removal version. Oracle:
 * the shipped plugin, run by ESLint itself, on the generated list.
 */

const pluginUrl = pathToFileURL(resolve("eslint-plugin/index.js")).href;
const list = JSON.parse(readFileSync("eslint-plugin/deprecations.json", "utf8"));

async function lint(code: string) {
  const plugin = (await import(/* @vite-ignore */ pluginUrl)).default;
  return new Linter().verify(
    code,
    [
      {
        files: ["**/*.tsx"],
        plugins: { "design-system": plugin },
        rules: { "design-system/no-deprecated": "error" },
        languageOptions: { parser: tseslint.parser, sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "page.tsx" },
  );
}

describe("no-deprecated", () => {
  it("names the replacement and the removal version", async () => {
    const [message] = await lint('import { Notice } from "@ki4jlu/design-system";');
    const note = list.exports.Notice;
    expect(message.message).toBe(`\`Notice\` is deprecated since ${note.since} and removed in ${note.removal}. ${note.replacement} [API-01]`);
  });

  it.each([
    ['import { Notice } from "@ki4jlu/design-system";', 1],
    ['import { Notice as Box } from "@ki4jlu/design-system";\n<Box />', 1],
    ['import type { SpeakerDotProps } from "@ki4jlu/design-system";', 1],
    ['import * as DS from "@ki4jlu/design-system";\n<DS.Notice />', 1],
    ['import * as DS from "@ki4jlu/design-system";\nconst C = DS.SpeakerDot;', 1],
    ['import * as DS from "@ki4jlu/design-system";\ntype P = DS.SpeakerDotProps;', 1],
    ['import { PageHeader } from "@ki4jlu/design-system";\n<PageHeader title="A" actions={x} />', 1],
    ['import { AppShellLayout as Shell } from "@ki4jlu/design-system";\n<Shell search={x} mobileTabBarLabel="Tabs" />', 2],
    ['import * as DS from "@ki4jlu/design-system";\n<DS.PageHeader title="A" actions={x} />', 1],
    ['export { Notice as Banner } from "@ki4jlu/design-system";', 1],
    ['export type { SpeakerDotProps } from "@ki4jlu/design-system";', 1],
    ['import * as DS from "@ki4jlu/design-system";\nconst C = DS["Notice"];', 1],
    ['import * as DS from "@ki4jlu/design-system";\nconst { Notice, Alert } = DS;', 1],
    ['import { AppShellLayout } from "@ki4jlu/design-system";\n<AppShellLayout {...{ search: x }} />', 1],
  ])("flags %s", async (code, count) => {
    const messages = await lint(code);
    expect(messages.map((m) => m.ruleId)).toEqual(Array(count).fill("design-system/no-deprecated"));
  });

  it.each([
    'import { Alert, ColorSwatch } from "@ki4jlu/design-system";\n<Alert />',
    'import { PageHeader } from "@ki4jlu/design-system";\n<PageHeader title="A" />',
    'import { Notice } from "./notice";\n<Notice />',
    'import { PageHeader } from "./page-header";\n<PageHeader actions={x} />',
    'import { PageHeader } from "@ki4jlu/design-system";\nfunction F({ PageHeader }) { return <PageHeader actions={x} />; }',
    'const DS = { Notice: 1 };\nDS.Notice;\nconst { Notice } = DS;',
    'import { PageHeader } from "@ki4jlu/design-system";\n<PageHeader toString={f} constructor={g} />',
    'import { AppShellLayout } from "@ki4jlu/design-system";\n<AppShellLayout {...props} />',
    'export { Alert } from "@ki4jlu/design-system";\nexport { Notice } from "./notice";',
  ])("leaves %s alone", async (code) => {
    expect(await lint(code)).toEqual([]);
  });
});
