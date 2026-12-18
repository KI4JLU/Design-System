/*
 * The design rules, one record per rule in `rules/<ID>.md` (PATTERN_GOVERNANCE.md §4): a front
 * matter of `key: value` lines, then the rule's details as Markdown. This module only parses,
 * checks and formats them, so it runs in Node (the test, `scripts/rules.mjs`) and in the
 * Storybook page alike; whoever calls it reads the files.
 *
 * Front matter: one key per line; a value may go on over lines indented by two spaces, which
 * are joined with a space. A value YAML would read differently (it starts with a backtick or `#`,
 * holds `: `, …) is written in double quotes, so GitHub shows the front matter as it is meant.
 */

export const RULE_STATUSES = ["proposed", "accepted", "deprecated"] as const;
/** The enforcement ladder, strongest first (PATTERN_GOVERNANCE.md §5). */
export const ENFORCEMENT_LEVELS = ["api", "lint", "runtime", "visual", "review-only"] as const;
/**
 * A lint rule's severity in the plugin's `configs.recommended`. `off` keeps a rule out of it
 * (still exported, for older configs), e.g. when another rule reports the same code.
 */
export const LINT_SEVERITIES = ["error", "warn", "off"] as const;

export type RuleStatus = (typeof RULE_STATUSES)[number];
export type EnforcementLevel = (typeof ENFORCEMENT_LEVELS)[number];
export type LintSeverity = (typeof LINT_SEVERITIES)[number];

export interface RuleRecord {
  /** `<AREA>-<NN>`, e.g. `DLG-01`; the file is `rules/<id>.md`. Never reused. */
  id: string;
  title: string;
  status: RuleStatus;
  /** The rule in one testable sentence. */
  rule: string;
  /** Why, in one or two sentences. Hand-written. */
  why: string;
  /** The strongest level that carries the rule. */
  enforcement: EnforcementLevel;
  /** What carries it, or — for `review-only` — why nothing stronger fits. */
  enforcementNote?: string;
  /** The ESLint rule that enforces it, `design-system/<name>`. */
  lint?: string;
  /** The lint rule's severity in `configs.recommended`; default `error`. Only with `lint`. */
  severity?: LintSeverity;
  /** The owner's decision: the date (YYYY-MM-DD) and where it was made (`#185`, a commit). Not on a proposed rule. */
  decided?: string;
  decidedIn?: string;
  /** For a deprecated rule: the record that replaces it, if any. */
  supersededBy?: string;
  /** The rule's details, as Markdown. */
  body: string;
}

export const RULE_ID = /^[A-Z]{3}-\d{2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = new Set([
  "id",
  "title",
  "status",
  "rule",
  "why",
  "enforcement",
  "enforcementNote",
  "lint",
  "severity",
  "decided",
  "decidedIn",
  "supersededBy",
]);

/** Parses one record. Throws with the file name when it is not one. */
export function parseRule(file: string, source: string): RuleRecord {
  const text = source.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`${file}: no front matter (--- … ---)`);
  const fields: Record<string, string> = {};
  let last: string | undefined;
  for (const line of match[1].split("\n")) {
    if (line.trim() === "") continue;
    if (/^ {2}\S/.test(line) && last) {
      fields[last] += ` ${line.trim()}`;
      continue;
    }
    const pair = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`${file}: not a "key: value" line: ${line}`);
    const [, key, value] = pair;
    if (!KEYS.has(key)) throw new Error(`${file}: unknown key "${key}"`);
    if (key in fields) throw new Error(`${file}: "${key}" twice`);
    fields[key] = value.trim();
    last = key;
  }
  for (const [key, value] of Object.entries(fields)) fields[key] = scalar(file, key, value);
  return { ...(fields as unknown as Omit<RuleRecord, "body">), body: match[2].trim() };
}

// What YAML would not read as the same plain string: GitHub renders the front matter as YAML,
// so a value that starts with one of these, or holds `: ` or ` #`, is written in double quotes.
const UNSAFE_START = /^[`#&*!|>'"%@,[\]{}?:-]/;
const UNSAFE_INSIDE = /: | #|:$/;

/** A front-matter value as text: plain, or in double quotes with `\"` and `\\` escaped. */
function scalar(file: string, key: string, value: string): string {
  if (value.startsWith('"')) {
    const inner = /^"((?:[^"\\]|\\["\\])*)"$/.exec(value);
    if (!inner) throw new Error(`${file}: ${key} opens a quote it does not close`);
    return inner[1].replace(/\\(["\\])/g, "$1");
  }
  if (UNSAFE_START.test(value) || UNSAFE_INSIDE.test(value)) {
    throw new Error(`${file}: ${key} must be in double quotes (YAML would read it differently)`);
  }
  return value;
}

/** What is wrong with a record, as sentences; empty when it is valid. */
export function checkRule(record: RuleRecord, file: string): string[] {
  const problems: string[] = [];
  const need = (key: keyof RuleRecord) => {
    if (!record[key]) problems.push(`${key} is missing`);
  };
  (["id", "title", "status", "rule", "why", "enforcement"] as const).forEach(need);
  if (record.id && !RULE_ID.test(record.id)) problems.push(`id "${record.id}" is not <AREA>-<NN>`);
  if (record.id && !file.endsWith(`${record.id}.md`)) problems.push(`the file is not named ${record.id}.md`);
  if (record.status && !RULE_STATUSES.includes(record.status)) problems.push(`status "${record.status}" is not one of ${RULE_STATUSES.join(", ")}`);
  if (record.enforcement && !ENFORCEMENT_LEVELS.includes(record.enforcement)) {
    problems.push(`enforcement "${record.enforcement}" is not one of ${ENFORCEMENT_LEVELS.join(", ")}`);
  }
  if (record.enforcement === "lint" && !record.lint) problems.push("enforcement is lint, but no lint rule is named");
  if (record.lint && !/^design-system\/[a-z-]+$/.test(record.lint)) problems.push(`lint "${record.lint}" is not design-system/<name>`);
  if (record.severity !== undefined && !record.lint) problems.push("severity needs a lint rule");
  if (record.severity !== undefined && !LINT_SEVERITIES.includes(record.severity)) problems.push(`severity "${record.severity}" is not one of ${LINT_SEVERITIES.join(", ")}`);
  if (record.enforcement === "review-only" && !record.enforcementNote) {
    problems.push("review-only needs an enforcementNote: why nothing stronger fits (PATTERN_GOVERNANCE.md §5)");
  }
  if (record.status === "proposed" && (record.decided || record.decidedIn)) problems.push("a proposed rule has no decision");
  if (record.status !== "proposed" && !(record.decided && record.decidedIn)) problems.push("an accepted or deprecated rule needs decided and decidedIn");
  if (record.decided && !DATE.test(record.decided)) problems.push(`decided "${record.decided}" is not YYYY-MM-DD`);
  if (record.supersededBy && record.status !== "deprecated") problems.push("only a deprecated rule is superseded");
  return problems;
}

/** Records in ID order. */
export const sortRules = (records: RuleRecord[]) => [...records].sort((a, b) => a.id.localeCompare(b.id));

/** The Storybook page of the rules; a rule's section is its anchor. */
export const RULES_PAGE_ID = "rules--docs";
export const ruleAnchor = (id: string) => id.toLowerCase();

const cell = (text: string) => text.replace(/\|/g, "\\|");

/** The compact index for agents and reviews, `rules/INDEX.md`. */
export function serializeIndex(records: RuleRecord[]): string {
  const rows = sortRules(records).map((r) =>
    [
      `[${r.id}](./${r.id}.md)`,
      cell(r.title),
      r.status === "accepted" ? `accepted ${r.decided}` : r.status,
      r.enforcement,
      r.lint ? `\`${r.lint}\`${r.severity && r.severity !== "error" ? ` (${r.severity})` : ""}` : "—",
      cell(r.rule),
    ].join(" | "),
  );
  return [
    "# Design rules — index",
    "",
    "<!-- Generated from the records in this folder by `node scripts/rules.mjs`. Do not edit. -->",
    "",
    "One record per rule: `<ID>.md` in this folder. Only `accepted` rules are binding; a `proposed`",
    "rule waits for the owner's decision (docs/PATTERN_GOVERNANCE.md). Lint messages cite the ID in",
    "brackets, e.g. `[PAG-01]`. The plugin's `configs.recommended` turns every accepted rule's lint",
    "rule on as `error`, or with the severity in parentheses; `off` stays out of it.",
    "",
    "| ID | Title | Status | Enforcement | Lint rule | Rule |",
    "|---|---|---|---|---|---|",
    ...rows.map((row) => `| ${row} |`),
    "",
  ].join("\n");
}

/**
 * `eslint-plugin/recommended.json`, the rules of the plugin's `configs.recommended` with their
 * severity: every accepted record's lint rule, unless its severity is `off`.
 */
export function serializeRecommended(records: RuleRecord[]): string {
  const rules: Record<string, LintSeverity> = {};
  for (const r of sortRules(records)) {
    const severity = r.severity ?? "error";
    if (r.status === "accepted" && r.lint && severity !== "off") rules[r.lint] = severity;
  }
  return `${JSON.stringify(rules, null, 2)}\n`;
}

export const RULES_DIR = "rules";
export const RULES_INDEX = "rules/INDEX.md";
export const RECOMMENDED_FILE = "eslint-plugin/recommended.json";
/** A record's file name, as opposed to the index. */
export const isRecordFile = (name: string) => /^[A-Z]{3}-\d{2}\.md$/.test(name);

/** The records among `[file, source]` pairs (any path ending in the file name), in ID order. */
export function parseRules(files: [file: string, source: string][]): { file: string; record: RuleRecord }[] {
  return files
    .filter(([file]) => isRecordFile(file.split("/").pop() ?? ""))
    .map(([file, source]) => ({ file, record: parseRule(file, source) }))
    .sort((a, b) => a.record.id.localeCompare(b.record.id));
}

/** A do or don't example: a story tagged `rule:<ID>` and `do` or `dont`. */
export interface RuleExample {
  /** The story's Storybook id. */
  id: string;
  name: string;
  kind: "do" | "dont";
}

/**
 * The do and don't stories of every rule, from the entries of Storybook's `index.json`, in
 * index order (do first within a rule).
 */
export function ruleExamples(
  entries: Record<string, { id: string; name: string; type: string; tags?: string[] }>,
): Map<string, RuleExample[]> {
  const examples = new Map<string, RuleExample[]>();
  for (const entry of Object.values(entries)) {
    if (entry.type !== "story" || !entry.tags) continue;
    const kind = entry.tags.includes("do") ? "do" : entry.tags.includes("dont") ? "dont" : undefined;
    if (!kind) continue;
    for (const tag of entry.tags) {
      const id = /^rule:([A-Z]{3}-\d{2})$/.exec(tag)?.[1];
      if (!id) continue;
      const list = examples.get(id) ?? [];
      list.push({ id: entry.id, name: entry.name, kind });
      examples.set(id, list);
    }
  }
  for (const list of examples.values()) list.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "do" ? -1 : 1));
  return examples;
}
