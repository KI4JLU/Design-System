// Runs the consumer skill's evals (evals/jlu-design-system/cases.json) with the
// `claude` CLI. Each case gets a scratch app that has the package "installed"
// (package.json, manifest, skill, lint plugin) and the skill linked into
// `.claude/skills/` the way the README tells an app to. Claude writes the
// screen; this script checks it:
//
//   - every name imported from the package exists (the manifest),
//   - for each `uses` entry, one of its names is imported,
//   - the package's own lint rules report no error (colours, deprecated APIs, …).
//
// Not part of `npm test`: it calls a model and costs money.
//
//   node scripts/eval-skill.mjs [case-id …]
//   EVAL_MODEL=sonnet EVAL_CONCURRENCY=2 node scripts/eval-skill.mjs
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { ESLint } from "eslint";
import tseslint from "typescript-eslint";
import ts from "typescript";
import designSystem from "../eslint-plugin/index.js";

const ROOT = resolve(import.meta.dirname, "..");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(ROOT, "manifest/design-system.json"), "utf8"));
const { cases } = JSON.parse(readFileSync(join(ROOT, "evals/jlu-design-system/cases.json"), "utf8"));
/** `<entry point> <name>` of every export: a name counts only from the entry that has it. */
const exported = new Set(manifest.exports.map((entry) => `${entry.from} ${entry.name}`));
const PACKAGES = new Set(Object.keys(manifest.entryPoints));
const SCREEN = "src/Screen.tsx";

const only = process.argv.slice(2);
const unknownIds = only.filter((id) => !cases.some((c) => c.id === id));
if (unknownIds.length) {
  console.error(`No such case: ${unknownIds.join(", ")}. Cases: ${cases.map((c) => c.id).join(", ")}`);
  process.exit(2);
}
const selected = only.length ? cases.filter((c) => only.includes(c.id)) : cases;
const concurrency = Number(process.env.EVAL_CONCURRENCY ?? 4);
if (!Number.isInteger(concurrency) || concurrency < 1) {
  console.error(`EVAL_CONCURRENCY must be a positive integer, not "${process.env.EVAL_CONCURRENCY}".`);
  process.exit(2);
}
const runDir = mkdtempSync(join(tmpdir(), "jlu-skill-eval-"));

/** A scratch app with the package as a consumer has it after `npm install`. */
function scratchApp(id) {
  const dir = join(runDir, id);
  const installed = join(dir, "node_modules", pkg.name);
  mkdirSync(installed, { recursive: true });
  cpSync(join(ROOT, "package.json"), join(installed, "package.json"));
  for (const folder of pkg.files.filter((f) => f !== "dist")) cpSync(join(ROOT, folder), join(installed, folder), { recursive: true });
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({ name: "eval-app", private: true, type: "module", dependencies: { [pkg.name]: pkg.version, react: "^19.2.0" } }, null, 2),
  );
  mkdirSync(join(dir, ".claude", "skills"), { recursive: true });
  symlinkSync(join("..", "..", "node_modules", pkg.name, "skills", "jlu-design-system"), join(dir, ".claude", "skills", "jlu-design-system"));
  mkdirSync(join(dir, "src"));
  return dir;
}

function claude(dir, prompt) {
  const args = [
    "-p",
    prompt,
    "--permission-mode",
    "acceptEdits",
    "--allowedTools",
    "Read,Write,Edit,Glob,Grep,Skill",
    "--setting-sources",
    "project",
    "--no-session-persistence",
    "--output-format",
    "stream-json",
    "--verbose",
  ];
  if (process.env.EVAL_MODEL) args.push("--model", process.env.EVAL_MODEL);
  return new Promise((done) => {
    const child = spawn("claude", args, { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (out += chunk));
    child.on("close", (status) => {
      writeFileSync(join(dir, "transcript.jsonl"), out);
      done({ status, out });
    });
  });
}

/** What the file imports from the package, as `{ from, name }`. */
function importedNames(file) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names = [];
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !PACKAGES.has(statement.moduleSpecifier.text)) continue;
    const bindings = statement.importClause?.namedBindings;
    const from = statement.moduleSpecifier.text;
    if (bindings && ts.isNamedImports(bindings)) names.push(...bindings.elements.map((e) => ({ from, name: (e.propertyName ?? e.name).text })));
  }
  return names;
}

// Its `cwd` is the scratch app: ESLint ignores a file outside it.
const linter = (cwd) =>
  new ESLint({
    cwd,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["**/*.tsx"],
        languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
        plugins: { "design-system": designSystem },
        // Every rule the package ships, as an error.
        rules: Object.fromEntries(Object.keys(designSystem.rules).map((rule) => [`design-system/${rule}`, "error"])),
      },
    ],
  });

/** What is wrong with the screen in `dir`. */
async function check(dir, uses) {
  const file = join(dir, SCREEN);
  if (!existsSync(file)) return [`no ${SCREEN}`];
  const failures = [];
  const imports = importedNames(file);
  const unknown = imports.filter(({ from, name }) => !exported.has(`${from} ${name}`));
  if (unknown.length) failures.push(`not exported: ${unknown.map(({ from, name }) => `${name} from ${from}`).join(", ")}`);
  const names = imports.filter(({ from, name }) => exported.has(`${from} ${name}`)).map(({ name }) => name);
  for (const group of uses) if (!group.some((name) => names.includes(name))) failures.push(`missing: ${group.join(" | ")}`);
  const [lint] = await linter(dir).lintFiles([file]);
  // `ruleId` null: a file ESLint could not parse, or ignored.
  for (const message of lint.messages.filter((m) => m.severity === 2 || m.ruleId === null)) {
    failures.push(`lint ${message.ruleId ?? "parse"}: ${message.message.split("\n")[0]}`);
  }
  return failures;
}

// The checks must be able to fail: a screen that breaks each of them first.
{
  const dir = join(runDir, "_self-check");
  mkdirSync(join(dir, "src"), { recursive: true });
  writeFileSync(
    join(dir, SCREEN),
    `import { Notice, NoSuchThing } from "${pkg.name}";\nimport { Button } from "${pkg.name}/a2ui";\nexport function Screen() {\n  return <div className="bg-blue-500"><Notice>x</Notice><button>y</button><NoSuchThing /></div>;\n}\n`,
  );
  const failures = (await check(dir, [["Button"]])).join("\n");
  for (const expected of ["NoSuchThing from", `Button from ${pkg.name}/a2ui`, "missing: Button", "no-hardcoded-colors", "no-deprecated"]) {
    if (!failures.includes(expected)) {
      console.error(`The checks miss "${expected}"; they reported:\n${failures}`);
      process.exit(2);
    }
  }
}

async function runCase(entry) {
  const dir = scratchApp(entry.id);
  const prompt = [
    `This is a React 19 + Tailwind 4 app that uses ${pkg.name} (installed in node_modules).`,
    `Write this screen as one file, ${SCREEN}, exporting a component \`Screen\`:`,
    entry.prompt,
    "Use placeholder data. Do not install packages or run commands.",
  ].join("\n");
  const started = Date.now();
  const { out } = await claude(dir, prompt);
  const seconds = Math.round((Date.now() - started) / 1000);
  const skillUsed = /"name":"Skill"[^}]*jlu-design-system|skills\/jlu-design-system\/(SKILL|references)/.test(out);
  const result = out.split("\n").filter(Boolean).map((line) => { try { return JSON.parse(line); } catch { return {}; } }).find((e) => e.type === "result");
  const failures = await check(dir, entry.uses);
  return { id: entry.id, pass: failures.length === 0, failures, skillUsed, seconds, cost: result?.total_cost_usd, dir };
}

const results = [];
const queue = [...selected];
await Promise.all(
  Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const entry = queue.shift();
      const outcome = await runCase(entry);
      console.error(`${outcome.pass ? "pass" : "FAIL"} ${entry.id}`);
      results.push(outcome);
    }
  }),
);
results.sort((a, b) => selected.findIndex((c) => c.id === a.id) - selected.findIndex((c) => c.id === b.id));

const lines = ["| Case | Result | Skill read | Time | Cost | Failures |", "|---|---|---|---|---|---|"];
for (const r of results) {
  lines.push(`| ${r.id} | ${r.pass ? "pass" : "fail"} | ${r.skillUsed ? "yes" : "no"} | ${r.seconds}s | ${r.cost === undefined ? "" : `$${r.cost.toFixed(2)}`} | ${r.failures.join("; ").replace(/\|/g, "\\|")} |`);
}
const passed = results.filter((r) => r.pass).length;
if (results.length === 0) process.exit(2);
lines.push("", `${passed}/${results.length} passed. Scratch apps and transcripts: ${runDir}`);
writeFileSync(join(runDir, "results.json"), JSON.stringify(results, null, 2));
console.log(lines.join("\n"));
process.exit(passed === results.length ? 0 : 1);
