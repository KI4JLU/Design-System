import { useEffect, useState, type MouseEvent } from "react";
import { Markdown, Unstyled } from "@storybook/addon-docs/blocks";
import { Badge } from "../components/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/table";
import { loadIndex } from "./catalog";
import { parseRules, ruleAnchor, ruleExamples, type RuleExample, type RuleRecord, type RuleStatus } from "./rules";
import { Sentence } from "./markdown-sentence";

/*
 * The `Rules` page: every record in `rules/`, read at build time, and the do / don't stories
 * tagged with a rule's ID, read from Storybook's index. Nothing on the page is written by hand.
 */

const files = import.meta.glob<string>("../../rules/*.md", { query: "?raw", import: "default", eager: true });
const records = parseRules(Object.entries(files)).map(({ record }) => record);

const REPO = "https://github.com/KI4JLU/Design-System/blob/main";

/** A record's links, relative to `rules/`, as they work on this page: another record is its section. */
const pageLinks = (markdown: string) =>
  markdown
    .replace(/\]\(\.\/([A-Z]{3}-\d{2})\.md\)/g, (_, id: string) => `](#${ruleAnchor(id)})`)
    .replace(/\]\(\.\.\//g, `](${REPO}/`);

const STATUS_TONE: Record<RuleStatus, "success" | "warning" | "neutral"> = {
  accepted: "success",
  proposed: "warning",
  deprecated: "neutral",
};

function Status({ record }: { record: RuleRecord }) {
  return (
    <Badge tone={STATUS_TONE[record.status]}>
      {record.status}
      {record.decided ? ` ${record.decided}` : ""}
    </Badge>
  );
}

/** Scrolls this page to a rule's section, inside the docs pane. */
function jump(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ block: "start" });
}

/** ID, title, status, enforcement and lint rule of every record; the ID leads to its section. */
export function RuleIndex() {
  return (
    <div className="rounded-[var(--ui-radius-box)] bg-surface p-gutter text-on-surface">
      <Table variant="grid" aria-label="Rules">
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Enforcement</TableHead>
            <TableHead>Lint rule</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell className="whitespace-nowrap">
                {/* The preview's `<base target="_parent">` would send a bare anchor to the manager's window. */}
                <a href={`#${ruleAnchor(record.id)}`} onClick={jump} className="font-mono text-sm text-primary">
                  {record.id}
                </a>
              </TableCell>
              <TableCell>
                <Sentence text={record.title} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <Status record={record} />
              </TableCell>
              <TableCell className="whitespace-nowrap">{record.enforcement}</TableCell>
              <TableCell>
                {record.lint ? <code className="whitespace-nowrap font-mono text-sm">{record.lint}</code> : "—"}
                {record.severity && record.severity !== "error" ? ` (${record.severity})` : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Example({ example }: { example: RuleExample }) {
  return (
    <figure className="m-0 flex min-w-0 flex-1 flex-col gap-2">
      <figcaption>
        <Badge tone={example.kind === "do" ? "success" : "error"}>{example.kind === "do" ? "Do" : "Don't"}</Badge>{" "}
        <span className="text-sm text-on-surface-variant">{example.name}</span>
      </figcaption>
      {/* The story itself, as Storybook renders it: relative to this preview, so any base path holds. */}
      <iframe
        title={`${example.kind === "do" ? "Do" : "Don't"}: ${example.name}`}
        src={`iframe.html?id=${example.id}&viewMode=story`}
        className="h-96 w-full rounded-[var(--ui-radius-box)] border border-outline-variant bg-surface"
        loading="lazy"
      />
    </figure>
  );
}

/** Every record in full — its section is the rule's page — with its do / don't stories. */
export function RuleRecords() {
  const [examples, setExamples] = useState<Map<string, RuleExample[]>>(new Map());
  useEffect(() => {
    let live = true;
    loadIndex()
      .then(({ entries }) => live && setExamples(ruleExamples(entries)))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return (
    <>
      {records.map((record) => {
        const shown = examples.get(record.id) ?? [];
        return (
          <section key={record.id} id={ruleAnchor(record.id)}>
            <h2>
              {record.id} · {record.title}
            </h2>
            <Unstyled>
              <p className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
                <Status record={record} />
                <span>
                  Enforcement: <strong>{record.enforcement}</strong>
                  {record.lint ? (
                    <>
                      {" "}
                      (<code className="font-mono">{record.lint}</code>
                      {record.severity && record.severity !== "error" ? `, ${record.severity}` : null})
                    </>
                  ) : null}
                </span>
                {record.decidedIn ? <span>Decided in {record.decidedIn}</span> : null}
                {record.supersededBy ? <span>Superseded by {record.supersededBy}</span> : null}
              </p>
            </Unstyled>
            <Markdown>{pageLinks(`**Rule.** ${record.rule}\n\n**Why.** ${record.why}${
              record.enforcementNote ? `\n\n**Enforcement.** ${record.enforcementNote}` : ""
            }`)}</Markdown>
            {shown.length > 0 ? (
              <Unstyled>
                <div className="my-4 flex flex-wrap gap-4">
                  {shown.map((example) => (
                    <Example key={example.id} example={example} />
                  ))}
                </div>
              </Unstyled>
            ) : null}
            {record.body ? <Markdown>{pageLinks(record.body)}</Markdown> : null}
          </section>
        );
      })}
    </>
  );
}
