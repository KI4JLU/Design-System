import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import {
  checkRule,
  parseRule,
  parseRules,
  RECOMMENDED_FILE,
  RULE_ID,
  ruleExamples,
  RULES_DIR,
  RULES_INDEX,
  serializeIndex,
  serializeRecommended,
} from "./rules";

/*
 * The rule registry (`rules/<ID>.md`, PATTERN_GOVERNANCE.md §4): every record is valid, IDs are
 * unique, the index is current, and the lint plugin and the records agree — every rule of the
 * plugin cites exactly one record in all its messages, and that record names the rule back.
 */

const names = readdirSync(RULES_DIR);
const rules = parseRules(names.map((name) => [`${RULES_DIR}/${name}`, readFileSync(`${RULES_DIR}/${name}`, "utf8")]));
const byId = new Map(rules.map(({ record }) => [record.id, record]));

type PluginRule = { meta: { messages: Record<string, string>; docs: { url?: string } } };
const plugin = (await import(/* @vite-ignore */ pathToFileURL(resolve("eslint-plugin/index.js")).href)).default as {
  rules: Record<string, PluginRule>;
  configs: { recommended: { plugins: Record<string, unknown>; rules: Record<string, string> } };
};
const CITE = / \[([A-Z]{3}-\d{2})\]$/;

describe("rule records", () => {
  it("rules/ holds only records and the index", () => {
    expect(names.filter((name) => name !== "INDEX.md" && !/^[A-Z]{3}-\d{2}\.md$/.test(name))).toEqual([]);
  });

  it.each(rules.map(({ file, record }) => [file, record] as const))("%s is a valid record", (file, record) => {
    expect(checkRule(record, file)).toEqual([]);
  });

  it("links in a record work from the installed package too (no ../ into the repository)", () => {
    expect(rules.filter(({ record }) => /\]\(\.\.\//.test(`${record.body} ${record.enforcementNote ?? ""}`)).map(({ file }) => file)).toEqual([]);
  });

  it("IDs are unique", () => {
    expect(byId.size).toBe(rules.length);
  });

  it("a superseding record exists", () => {
    for (const { record } of rules) if (record.supersededBy) expect(byId.has(record.supersededBy), record.id).toBe(true);
  });

  it(`${RULES_INDEX} matches the records (npm run generate)`, () => {
    expect(readFileSync(RULES_INDEX, "utf8").replace(/\r\n/g, "\n")).toBe(serializeIndex(rules.map(({ record }) => record)));
  });

  it(`${RECOMMENDED_FILE} matches the records (npm run generate)`, () => {
    expect(readFileSync(RECOMMENDED_FILE, "utf8").replace(/\r\n/g, "\n")).toBe(serializeRecommended(rules.map(({ record }) => record)));
  });

  it("a severity goes with a lint rule and is error, warn or off", () => {
    const record = (extra: string) =>
      parseRule("rules/ABC-01.md", `---\nid: ABC-01\ntitle: T\nstatus: proposed\nrule: R\nwhy: W\nenforcement: api\n${extra}---\n`);
    expect(checkRule(record("severity: warn\n"), "rules/ABC-01.md")).toEqual(["severity needs a lint rule"]);
    expect(checkRule(record("lint: design-system/x\nseverity: loud\n"), "rules/ABC-01.md")).toEqual(['severity "loud" is not one of error, warn, off']);
    expect(checkRule(record("lint: design-system/x\nseverity: off\n"), "rules/ABC-01.md")).toEqual([]);
    expect(checkRule(record("lint: design-system/x\nseverity:\n"), "rules/ABC-01.md")).toEqual(['severity "" is not one of error, warn, off']);
  });

  it("rejects what is not a record", () => {
    expect(() => parseRule("rules/X.md", "no front matter")).toThrow(/front matter/);
    expect(() => parseRule("rules/X.md", "---\nid: X\nfoo: bar\n---\n")).toThrow(/unknown key/);
    const accepted = parseRule("rules/ABC-01.md", "---\nid: ABC-01\ntitle: T\nstatus: accepted\nrule: R\nwhy: W\nenforcement: review-only\n---\n");
    expect(checkRule(accepted, "rules/ABC-01.md")).toEqual([
      "review-only needs an enforcementNote: why nothing stronger fits (PATTERN_GOVERNANCE.md §5)",
      "an accepted or deprecated rule needs decided and decidedIn",
    ]);
  });
});

describe("lint rules and records", () => {
  it.each(Object.entries(plugin.rules))("design-system/%s cites one record in every message", (name, rule) => {
    const ids = Object.values(rule.meta.messages).map((message) => CITE.exec(message)?.[1]);
    const [id] = ids;
    expect(id, "a message ends with [<ID>]").toBeDefined();
    expect(new Set(ids)).toEqual(new Set([id]));
    expect(byId.get(id!)?.lint, `rules/${id}.md names this rule as its lint`).toBe(`design-system/${name}`);
    expect(rule.meta.docs.url).toMatch(new RegExp(`/rules/${id}\\.md$`));
  });

  it("configs.recommended is the plugin with the generated rules and severities", () => {
    const { recommended } = plugin.configs;
    expect(recommended.plugins["design-system"]).toBe(plugin);
    expect(recommended.rules).toEqual(JSON.parse(readFileSync(RECOMMENDED_FILE, "utf8")));
  });

  it("every lint rule a record names exists in the plugin", () => {
    const named = rules.flatMap(({ record }) => (record.lint ? [record.lint] : []));
    expect(named.filter((lint) => !(lint.replace("design-system/", "") in plugin.rules))).toEqual([]);
    expect(new Set(named).size).toBe(named.length);
  });
});

describe("do and don't stories", () => {
  it("collects the stories tagged rule:<ID> with do or dont, do first", () => {
    const examples = ruleExamples({
      a: { id: "a", name: "A", type: "story", tags: ["rule:DLG-01", "dont"] },
      b: { id: "b", name: "B", type: "story", tags: ["rule:DLG-01", "do"] },
      c: { id: "c", name: "C", type: "story", tags: ["rule:DLG-02"] },
      d: { id: "d--docs", name: "Docs", type: "docs", tags: ["rule:DLG-02", "do"] },
    });
    expect(Object.fromEntries(examples)).toEqual({
      "DLG-01": [
        { id: "b", name: "B", kind: "do" },
        { id: "a", name: "A", kind: "dont" },
      ],
    });
  });

  it("every rule:<ID> tag in a story names a record", () => {
    const files = execFileSync("git", ["grep", "-l", "rule:", "--", "src/**/*.stories.tsx"], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
    // The whole tag, as the page matches it: `rule:DLG-010` or `rule:DLG-1` would silently show nowhere.
    const tags = files.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/["'`]rule:([^"'`]*)["'`]/g)].map((m) => m[1]));
    expect(tags.length).toBeGreaterThan(0);
    expect(tags.filter((id) => !RULE_ID.test(id) || !byId.has(id))).toEqual([]);
  });
});
