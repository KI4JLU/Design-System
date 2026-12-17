// `npm run build-storybook`: builds the Storybook, puts the licences of the
// fonts it ships beside them, and checks the components overview. Arguments go
// to `storybook build` (`npm run build-storybook -- -o out`); the two steps
// after it work on the directory that build wrote to.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";

const args = process.argv.slice(2);
const { values } = parseArgs({
  args,
  options: { "output-dir": { type: "string", short: "o", default: "storybook-static" } },
  strict: false,
});
const dir = String(values["output-dir"]);

function node(script, scriptArgs) {
  const result = spawnSync(process.execPath, [script, ...scriptArgs], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const require = createRequire(import.meta.url);
const storybookPackage = require.resolve("storybook/package.json");
const { bin } = require(storybookPackage);
node(join(dirname(storybookPackage), typeof bin === "string" ? bin : bin.storybook), ["build", ...args]);

// The OFL asks for its text wherever the font files go.
for (const font of ["inter", "manrope"]) {
  const target = join(dir, "vendor/fonts", font);
  mkdirSync(target, { recursive: true });
  copyFileSync(join("node_modules/@fontsource", font, "LICENSE"), join(target, "LICENSE"));
}

// The stories ship the registry components' code too, so their MIT notices go with it.
copyFileSync("src/vendor/registry-LICENSES.txt", join(dir, "vendor/registry-LICENSES.txt"));

node("scripts/check-catalog.mjs", [dir]);
