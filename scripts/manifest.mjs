// Writes manifest/design-system.json (the public API as data, shipped as
// `@ki4jlu/design-system/manifest.json`) and the consumer skill's reference
// files (skills/jlu-design-system/references/), both from the source. A unit
// test (src/docs/manifest.test.ts) fails when either is stale.
//
//   node scripts/manifest.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildManifest, MANIFEST_FILE, serializeManifest, SKILL_DIR } from "../src/docs/manifest.ts";
import { skillReferences } from "../src/docs/skill-references.ts";

const manifest = buildManifest();
mkdirSync(dirname(MANIFEST_FILE), { recursive: true });
writeFileSync(MANIFEST_FILE, serializeManifest(manifest));

// Written afresh: a group that is gone leaves no file behind.
rmSync(join(SKILL_DIR, "references"), { recursive: true, force: true });
for (const [file, text] of Object.entries(skillReferences(manifest))) {
  mkdirSync(dirname(join(SKILL_DIR, file)), { recursive: true });
  writeFileSync(join(SKILL_DIR, file), text);
}
