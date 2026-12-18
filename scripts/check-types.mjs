// Fails the build when a `types` path that package.json advertises is missing
// from dist: a consumer's TypeScript would find no declarations.
import { existsSync, readFileSync } from "node:fs";

const { exports } = JSON.parse(readFileSync("package.json", "utf8"));
const missing = Object.values(exports)
  .map((entry) => (typeof entry === "object" ? entry.types : undefined))
  .filter((types) => types && !existsSync(types));
if (missing.length > 0) {
  console.error(`package.json advertises declarations the build did not write:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
