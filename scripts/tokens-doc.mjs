// Writes docs/TOKENS.md from src/tokens.css. A unit test (src/docs/tokens.test.ts)
// fails when the two drift apart.
//
//   node scripts/tokens-doc.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { parseTokens, tokensMarkdown } from "../src/docs/tokens.ts";

const docs = parseTokens(readFileSync("src/tokens.css", "utf8"));
if (docs.undocumented.length > 0) {
  console.error(`These tokens in src/tokens.css say nothing about their purpose:\n  ${docs.undocumented.join("\n  ")}`);
  process.exit(1);
}
writeFileSync("docs/TOKENS.md", tokensMarkdown(docs));
