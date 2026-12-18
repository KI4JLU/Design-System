// Writes eslint-plugin/deprecations.json from the `@deprecated` notes in the
// source. The lint rule `design-system/no-deprecated` and Storybook's
// „Deprecated APIs" page read it; a unit test (src/docs/deprecations.test.ts)
// fails when it is stale or a note does not follow the form.
//
//   node scripts/deprecations.mjs
import { writeFileSync } from "node:fs";
import { collectDeprecations, DEPRECATIONS_FILE, serializeDeprecations } from "../src/docs/deprecations.ts";

const { deprecations, malformed } = collectDeprecations();
if (malformed.length > 0) {
  console.error(`These @deprecated notes do not read "<since> — <instead>. Removed in <version>.":\n  ${malformed.join("\n  ")}`);
  process.exit(1);
}
writeFileSync(DEPRECATIONS_FILE, serializeDeprecations(deprecations));
