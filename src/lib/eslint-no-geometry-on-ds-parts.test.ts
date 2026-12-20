import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/no-geometry-on-ds-parts` (CMP-07). Oracle: the shipped
 * plugin, run by ESLint itself; the expected messages are literals.
 */

const pluginUrl = pathToFileURL(resolve("eslint-plugin/index.js")).href;

async function lint(code: string) {
  const plugin = (await import(/* @vite-ignore */ pluginUrl)).default;
  return new Linter()
    .verify(
      code,
      [
        {
          files: ["**/*.jsx"],
          plugins: { "design-system": plugin },
          rules: { "design-system/no-geometry-on-ds-parts": "error" },
          languageOptions: { sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
        },
      ],
      { filename: "view.jsx" },
    )
    .map((m) => m.message);
}

const IMPORTS =
  'import { DialogContent, InputGroupAddon, PromptInputSubmit, Button, Skeleton } from "@ki4jlu/design-system";\nimport * as DS from "@ki4jlu/design-system";\nimport { cn } from "./cn";\n';

const msg = (cls: string, component: string) =>
  `Geometry class '${cls}' on <${component}> — where a design-system part sits and how big it is belongs in the design system (a variant, size, slot or layout). Build it there, or add an eslint-disable with a reason. [CMP-07]`;

describe("no-geometry-on-ds-parts", () => {
  it.each([
    ['<DialogContent className="top-[22vh] translate-y-0 max-w-[44rem]" />', ["top-[22vh]", "translate-y-0"], "DialogContent"],
    ['<InputGroupAddon className="absolute bottom-1 left-3 p-0" />', ["absolute", "bottom-1", "left-3"], "InputGroupAddon"],
    ['<PromptInputSubmit className="size-10" />', ["size-10"], "PromptInputSubmit"],
    ['<Button className="h-7 sm:-inset-x-2 !end-0" />', ["h-7", "sm:-inset-x-2", "!end-0"], "Button"],
    ["<InputGroupAddon className={cn('absolute gap-1', open ? 'right-2.5' : 'right-3')} />", ["absolute", "right-2.5", "right-3"], "InputGroupAddon"],
    ["<DS.Button className={`max-h-[30rem] ${x}`} />", ["max-h-[30rem]"], "Button"],
  ])("flags %s", async (jsx, classes, component) => {
    expect(await lint(IMPORTS + jsx)).toEqual(classes.map((c) => msg(c, component)));
  });

  it.each([
    // Layout: widths, margins, flex and grid placement (CMP-02); free heights.
    '<Button className="w-full ml-auto shrink-0 col-span-2 relative min-w-0 h-full min-h-0 max-h-none" />',
    // Not a design-system part: an app element or a local of the same name.
    '<div className="absolute top-0 size-10" />',
    // A skeleton is sized by its caller: the content's final size.
    '<Skeleton className="h-4 w-32 size-10" />',
    'function X() { const Button = (p) => null; return <Button className="absolute top-0" />; }',
  ])("accepts %s", async (jsx) => {
    expect(await lint(IMPORTS + jsx)).toEqual([]);
  });
});
