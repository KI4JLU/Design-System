// Fails when a building block has no sentence that says what it is for: its card
// on `Components overview` and the top of its docs page would be empty. The
// sentence is JSDoc — a component's guide holds only guidance; a template may
// still take it from its anatomy page's opening (`summary` in catalog.ts). Runs
// at the end of `npm run build-storybook`, on the two files the page reads.
//
//   node scripts/check-catalog.mjs [storybook-static]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildCatalog } from "../src/docs/catalog.ts";

const dir = process.argv[2] ?? "storybook-static";
const read = (file) => JSON.parse(readFileSync(join(dir, file), "utf8"));

const { components } = read("manifests/components.json");
const items = buildCatalog(read("index.json").entries, components).flatMap((section) =>
  section.groups.flatMap((group) => group.items),
);
const missing = items.filter((item) => !item.summary);

if (items.length === 0) {
  console.error(`No components found in ${dir}: the manifest or the sidebar sections have changed.`);
  process.exit(1);
}
if (missing.length > 0) {
  console.error(`${missing.length} of ${items.length} components do not say what they are for:`);
  for (const { id, name } of missing) console.error(`  ${name} (${components[id]?.path ?? id})`);
  console.error("Write a JSDoc sentence directly above the component, or above `meta` in its stories file.");
  process.exit(1);
}
console.log(`${items.length} components, each with a sentence that says what it is for.`);
