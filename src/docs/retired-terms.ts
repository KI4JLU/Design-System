import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

/*
 * Terms the repo no longer uses, such as apps that are not consumers any more.
 * The list, with a reason per term, is `retired-terms.json`; it is the one place
 * that names them. Checked by `retired-terms.test.ts` and, for pull requests
 * that touch only docs, by `scripts/retired-terms.mjs` in CI.
 * Runs in Node only, never in a page.
 */

export interface RetiredTerm {
  term: string;
  /** Case-insensitive regular expression. */
  pattern: string;
  reason: string;
}

export const RETIRED_TERMS_FILE = "src/docs/retired-terms.json";

/** History, kept as written: the hand-written changelog. */
const ALLOWED_FILES = new Set([RETIRED_TERMS_FILE, "docs/CHANGELOG-ARCHIVE.md", "package-lock.json"]);

export interface RetiredTermHit {
  file: string;
  line: number;
  term: string;
  text: string;
}

export function findRetiredTerms(): RetiredTermHit[] {
  const terms = JSON.parse(readFileSync(RETIRED_TERMS_FILE, "utf8")) as RetiredTerm[];
  const patterns = terms.map((t) => ({ term: t.term, re: new RegExp(t.pattern, "i") }));
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    .split("\0")
    .filter((file) => file && !ALLOWED_FILES.has(file));
  const hits: RetiredTermHit[] = [];
  for (const file of files) {
    let content: string;
    try {
      content = readFileSync(file, "utf8");
    } catch {
      continue; // listed but gone from the working tree (a deletion not yet staged)
    }
    if (content.includes("\0")) continue; // binary
    content.split("\n").forEach((text, i) => {
      for (const { term, re } of patterns) {
        if (re.test(text)) hits.push({ file, line: i + 1, term, text: text.trim() });
      }
    });
  }
  return hits;
}

export function formatHits(hits: RetiredTermHit[]): string {
  return hits.map((h) => `${h.file}:${h.line}  ${h.term}: ${h.text}`).join("\n");
}
