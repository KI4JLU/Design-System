/*
 * Installation and setup are described once, in README.md — the page GitHub
 * shows first. `Installation` in Storybook renders those sections from the
 * file itself, so the two cannot say different things.
 */

const REPOSITORY = "https://github.com/KI4JLU/Design-System/blob/main/";

/**
 * A `## heading` section of a Markdown file with its subsections, heading
 * line included, up to the next `##` heading. A `##` inside a code fence is
 * not a heading. Links into the repository (`docs/…`) become GitHub links,
 * because a Storybook page cannot follow them. Throws when the section is
 * gone, so a renamed README heading fails the build instead of emptying a page.
 */
export function readmeSection(markdown: string, heading: string): string {
  const lines = markdown.split("\n");
  const section: string[] = [];
  let inFence = false;
  let inSection = false;
  for (const line of lines) {
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    if (!inFence && /^## /.test(line)) {
      if (inSection) break;
      inSection = line.slice(3).trim() === heading;
    }
    if (inSection) section.push(line);
  }
  if (section.length === 0) throw new Error(`README.md has no "## ${heading}" section`);
  return section
    .join("\n")
    .trim()
    .replace(/\]\((?!https?:|#|mailto:|\?)([^)]+)\)/g, `](${REPOSITORY}$1)`);
}
