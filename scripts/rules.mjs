// Writes rules/INDEX.md, the compact index of the rule records in rules/, for
// agents and reviews, and eslint-plugin/recommended.json, the lint rules and
// severities of the plugin's `configs.recommended`. A unit test
// (src/docs/rules.test.ts) fails when either is stale or a record is invalid.
//
//   node scripts/rules.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { checkRule, parseRules, RECOMMENDED_FILE, RULES_DIR, RULES_INDEX, serializeIndex, serializeRecommended } from "../src/docs/rules.ts";

const rules = parseRules(readdirSync(RULES_DIR).map((name) => [`${RULES_DIR}/${name}`, readFileSync(`${RULES_DIR}/${name}`, "utf8")]));
const problems = rules.flatMap(({ file, record }) => checkRule(record, file).map((problem) => `${file}: ${problem}`));
if (problems.length > 0) {
  console.error(`Invalid rule records:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
const records = rules.map(({ record }) => record);
writeFileSync(RULES_INDEX, serializeIndex(records));
writeFileSync(RECOMMENDED_FILE, serializeRecommended(records));
