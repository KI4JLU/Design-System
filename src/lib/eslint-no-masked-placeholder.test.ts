import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/no-masked-placeholder`: a placeholder is never a row of dots
 * or asterisks. Oracle: the shipped plugin, run by ESLint itself.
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
        rules: { "design-system/no-masked-placeholder": "error" },
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "field.jsx" },
  );
}

describe("no-masked-placeholder", () => {
  it.each([
    '<Input type="password" placeholder="••••••••" />',
    '<FieldRow type="password" placeholder="********" />',
    "<input placeholder={'●●●● ●●●●'} />",
    "<Input placeholder={`····`} />",
    '<Input placeholder={"•".repeat(8)} />',
    '<Input placeholder={saved ? "••••••••" : undefined} />',
    '<Input placeholder={hint || "****"} />',
  ])("flags %s", async (code) => {
    const messages = await lint(code);
    expect(messages.map((m) => m.ruleId)).toEqual(["design-system/no-masked-placeholder"]);
    expect(messages.map((m) => m.message.endsWith(" [FRM-01]"))).toEqual([true]);
  });

  it.each([
    '<Input type="password" />',
    '<Input placeholder="Gib deinen Benutzernamen ein" />',
    '<Input placeholder="sk-••••1234" />',
    '<Input placeholder="/" />',
    '<Input placeholder="" />',
    "<Input placeholder={hint} />",
    '<Input placeholder={saved ? "Gespeichert" : undefined} />',
    '<Input placeholder={"ab".repeat(2)} />',
  ])("allows %s", async (code) => {
    expect(await lint(code)).toEqual([]);
  });
});
