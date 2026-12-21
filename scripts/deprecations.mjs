// Writes eslint-plugin/deprecations.json from the `@deprecated` notes in the
// source, after writing each note's removal version (`removalFor(since)`) into
// it. The lint rule `design-system/no-deprecated` and Storybook's
// „Deprecated APIs" page read the file; a unit test (src/docs/deprecations.test.ts)
// fails when it is stale, a note does not follow the form or a removal
// version is not the computed one.
//
//   node scripts/deprecations.mjs   (part of npm run generate)
import { readFileSync, writeFileSync } from "node:fs";
import { collectDeprecations, DEPRECATIONS_FILE, serializeDeprecations } from "../src/docs/deprecations.ts";

const first = collectDeprecations();
if (first.malformed.length > 0) {
  console.error(`These @deprecated notes do not read "<since> — <instead>. Removed in <version>.":\n  ${first.malformed.join("\n  ")}`);
  process.exit(1);
}
// Last position first, so earlier ranges in the same file stay valid.
for (const note of [...first.misdated].sort((a, b) => b.start - a.start)) {
  const source = readFileSync(note.file, "utf8");
  const tag = source.slice(note.start, note.end);
  // The last "Removed in <version>." of the tag; a JSDoc line may wrap inside it (`* `).
  const clause = new RegExp(`(Removed(?:\\s|\\*)+in(?:\\s|\\*)+)${note.written.replace(/\./g, "\\.")}\\.(?![\\s\\S]*Removed(?:\\s|\\*)+in)`);
  writeFileSync(note.file, source.slice(0, note.start) + tag.replace(clause, `$1${note.expected}.`) + source.slice(note.end));
}
const second = first.misdated.length > 0 ? collectDeprecations() : first;
if (second.misdated.length > 0) {
  console.error(`Could not write the removal version into:\n  ${second.misdated.map((m) => m.where).join("\n  ")}`);
  process.exit(1);
}
for (const note of first.misdated) console.log(`${note.where}: removed in ${note.expected} (was ${note.written})`);
const { deprecations } = second;
writeFileSync(DEPRECATIONS_FILE, serializeDeprecations(deprecations));
