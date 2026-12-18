import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/no-raw-ui-elements`: a raw <button>/<input> is flagged, except
 * as the render target of a DS component's `asChild` (a clickable Badge).
 * Oracle: the shipped plugin, run by ESLint itself.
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
        rules: { "design-system/no-raw-ui-elements": "error" },
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      },
    ],
    { filename: "chip.jsx" },
  );
}

describe("no-raw-ui-elements", () => {
  it.each([
    '<button type="button">x</button>',
    "<div><button>x</button></div>",
    "<Badge asChild={false}><button>x</button></Badge>",
    "<Badge><button>x</button></Badge>",
    "<input />",
    "<div asChild><button>x</button></div>",
    "<Badge asChild><input /></Badge>",
    "<Badge asChild={on}><button>x</button></Badge>",
  ])("flags %s", async (code) => {
    const messages = await lint(code);
    expect(messages.map((m) => m.ruleId)).toEqual(["design-system/no-raw-ui-elements"]);
    expect(messages.map((m) => m.message.endsWith(" [CMP-01]"))).toEqual([true]);
  });

  it.each([
    '<Badge asChild tone="primary"><button type="button">x</button></Badge>',
    "<Badge asChild={true}><button>x</button></Badge>",
    "<Badge asChild>{<button>x</button>}</Badge>",
  ])("allows the asChild target %s", async (code) => {
    expect(await lint(code)).toEqual([]);
  });
});
