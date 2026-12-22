import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/state-keeps-type` (CMP-08): a state changes colour, never
 * letter spacing, size or weight; the chosen entry may be font-medium.
 * Oracle: the shipped plugin, run by ESLint itself, on the record's examples.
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
        rules: { "design-system/state-keeps-type": "error" },
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "row.jsx" },
  );
}

describe("state-keeps-type", () => {
  it.each([
    ['<li className="data-[muted]:tracking-wide" />', "tracking"],
    ['<li className="hover:text-sm" />', "size"],
    ['<li className="aria-disabled:text-xs" />', "size"],
    ['<li className="data-[state=open]:text-[13px]" />', "size"],
    ['<li className="focus-visible:text-headline-md" />', "size"],
    ['<li className="group-hover/row:tracking-tight" />', "tracking"],
    ['<li className="hover:font-medium" />', "weight"],
    ['<li className="data-[state=checked]:font-semibold" />', "weight"],
    ['<li className="disabled:font-normal" />', "weight"],
    ['<li className={cn("p-2", "peer-data-[state=open]:tracking-wide")} />', "tracking"],
    ["const row = `flex ${x} hover:text-lg`;", "size"],
    // Codex: spellings that must not slip through.
    ['<li className="data-[active=false]:font-medium" />', "weight"],
    ['<li className="hover:text-sm/6" />', "size"],
    ['<li className="hover:text-[length:var(--text-base)]" />', "size"],
    ['<li className="data-expanded:font-semibold" />', "weight"],
    ['<li className="data-[expanded]:font-semibold" />', "weight"],
    ['<li className="[&>a:hover]:text-sm" />', "size"],
    ['<li className="hover:font-(weight:--my-weight)" />', "weight"],
    ['<li className="hover:font-[number:var(--weight)]" />', "weight"],
    ['<li className="hover:-tracking-[0.02em]" />', "tracking"],
  ])("flags %s", async (code, kind) => {
    const messages = await lint(code);
    expect(messages.map((m) => m.ruleId)).toEqual(["design-system/state-keeps-type"]);
    expect(messages[0].message).toContain(kind === "tracking" ? "letter spacing" : kind === "size" ? "font size" : "weight");
    expect(messages[0].message.endsWith(" [CMP-08]")).toBe(true);
  });

  it.each([
    // The chosen entry may be medium weight.
    '<li className="data-[state=checked]:font-medium data-[state=checked]:text-primary" />',
    '<li className="aria-selected:font-medium aria-[current=page]:font-medium" />',
    '<li className="data-[active=true]:font-medium data-active:font-medium" />',
    '<li className="group-data-[state=active]/tab:font-medium" />',
    '<li className="data-[state=selected]:font-medium" />',
    '<li className="hover:font-sans [&>a]:text-sm" />',
    // Colour, fill, border and opacity are what a state may change.
    '<li className="hover:text-primary data-[muted]:text-outline aria-disabled:opacity-60" />',
    '<li className="hover:text-[color:var(--color-primary)] hover:bg-hover" />',
    // A size variant is not a state; a breakpoint is not a state.
    '<li className="group-data-[size=sm]/empty:text-sm group-data-[size=sm]/empty:tracking-normal md:text-lg" />',
    // Type without a variant, and brackets with colons.
    '<li className="text-xs font-semibold tracking-[0.04em] [mask-image:linear-gradient(to_right,#000,transparent)]" />',
    // Prose with a colon.
    '<p title="Hinweis: text-sm hover" />',
  ])("passes %s", async (code) => {
    expect(await lint(code)).toEqual([]);
  });

  it("knows every size of the DS type scale", async () => {
    const { TYPE_SCALE } = await import(/* @vite-ignore */ pluginUrl);
    const tokens = readFileSync(resolve("src/tokens.css"), "utf8");
    const scale = [...tokens.matchAll(/^\s*--text-([a-z0-9-]+):/gm)].map((m) => m[1]).filter((n) => !n.includes("--"));
    expect([...TYPE_SCALE].sort()).toEqual([...new Set(scale)].sort());
  });
});
