// Writes CHANGELOG.md from merged pull requests: one section per release tag
// (`v*`), one line per pull request (its title), and under it the body's
// `**Consumers:**` paragraph when there is one. Nothing in it is typed by hand,
// so it is never committed: the publish workflow runs this, ships the file in
// the package and puts the release's section on its GitHub Release.
//
//   node scripts/changelog.mjs                  # CHANGELOG.md, every release
//   node scripts/changelog.mjs --release v1.2.3 # that release's section, to stdout
//
// Needs the whole git history with its tags, and `gh` signed in (or GH_TOKEN).
// A pull request belongs to the first tag whose history contains its merge
// commit; merged ones in no tag yet are listed as "Unreleased".
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ARCHIVE = "docs/CHANGELOG-ARCHIVE.md";
/** The last release in the archive: its pull requests and those before it are not listed again. */
const ARCHIVED_UNTIL = "v0.137.0";
/** The tags the publish workflow runs on (`v*`) that name a version, prereleases included. */
const RELEASE_TAG = /^v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const REPO = process.env.GITHUB_REPOSITORY ?? "KI4JLU/Design-System";

const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).trim();
const git = (...args) => run("git", args);

/** The `**Consumers:**` paragraph of a PR body: from that line to the next blank line. */
export function consumersNote(body) {
  const lines = (body ?? "").replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->[ \t]*\n?/g, "").split("\n");
  const start = lines.findIndex((line) => /^\s*\*\*Consumers:\*\*/.test(line));
  if (start === -1) return null;
  const paragraph = [];
  for (const line of lines.slice(start)) {
    if (line.trim() === "") break;
    paragraph.push(line.trim());
  }
  const text = paragraph.join(" ").trim();
  // The template's empty prompt ("**Consumers:**" alone, or "none") is no note.
  const rest = text.replace(/^\*\*Consumers:\*\*\s*/, "");
  return rest === "" || /^(none|n\/a|-)\.?$/i.test(rest) ? null : text;
}

function mergedPullRequests() {
  const json = run("gh", [
    "pr", "list", "--repo", REPO, "--state", "merged", "--limit", "5000",
    "--json", "number,title,body,mergeCommit",
  ]);
  return JSON.parse(json).filter((pr) => pr.mergeCommit?.oid);
}

function releaseTags() {
  const tags = git("tag", "--list", "v*", "--sort=v:refname").split("\n").filter(Boolean);
  return tags.filter((tag) => RELEASE_TAG.test(tag));
}

function sections() {
  const prs = mergedPullRequests();
  const byCommit = new Map(prs.map((pr) => [pr.mergeCommit.oid, pr]));
  const seen = new Set();
  const out = [];
  const take = (range) => {
    const found = [];
    for (const sha of git("rev-list", ...range).split("\n")) {
      const pr = byCommit.get(sha);
      if (pr && !seen.has(pr.number)) {
        seen.add(pr.number);
        found.push(pr);
      }
    }
    return found.sort((a, b) => b.number - a.number);
  };
  take([ARCHIVED_UNTIL]);
  let previous = ARCHIVED_UNTIL;
  const tags = releaseTags();
  for (const tag of tags.slice(tags.indexOf(ARCHIVED_UNTIL) + 1)) {
    const prsInTag = take(previous ? [`${previous}..${tag}`] : [tag]);
    out.push({ tag, date: git("log", "-1", "--format=%cs", tag), prs: prsInTag });
    previous = tag;
  }
  const unreleased = take([`${previous}..HEAD`]);
  return { releases: out.reverse(), unreleased };
}

function renderSection(heading, prs) {
  const lines = [`## ${heading}`, ""];
  if (prs.length === 0) lines.push("No merged pull requests.");
  for (const pr of prs) {
    lines.push(`- ${pr.title} ([#${pr.number}](https://github.com/${REPO}/pull/${pr.number}))`);
    const note = consumersNote(pr.body);
    if (note) lines.push(`  ${note}`);
  }
  return lines.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const { releases, unreleased } = sections();
  const releaseIndex = args.indexOf("--release");
  if (releaseIndex !== -1) {
    const tag = args[releaseIndex + 1];
    const release = releases.find((r) => r.tag === tag);
    if (!release) throw new Error(`No release tag ${tag}`);
    // Without its heading: GitHub shows the release's name above the notes.
    process.stdout.write(`${renderSection("", release.prs).split("\n").slice(2).join("\n")}\n`);
    return;
  }
  const parts = [
    "# Changelog",
    "",
    "Generated from merged pull requests by `scripts/changelog.mjs`: each line is a pull request's",
    `title, the indented text its \`**Consumers:**\` paragraph. Releases up to ${ARCHIVED_UNTIL.slice(1)} were written`,
    `by hand and are in [${ARCHIVE}](https://github.com/${REPO}/blob/main/${ARCHIVE}).`,
  ];
  if (unreleased.length > 0) parts.push("", renderSection("Unreleased", unreleased));
  for (const r of releases) parts.push("", renderSection(`${r.tag.slice(1)} — ${r.date}`, r.prs));
  writeFileSync("CHANGELOG.md", `${parts.join("\n")}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
