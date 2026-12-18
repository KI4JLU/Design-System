import { byText, STORYBOOK_URL, type Manifest, type ManifestExport, type ManifestProp } from "./manifest.ts";

/*
 * The reference files of the consumer skill (`skills/jlu-design-system/references/`),
 * written from the manifest alone. Only the skill's SKILL.md is written by hand,
 * and it says nothing these files say. `src/docs/manifest.test.ts` fails when a
 * file here and the source drift apart.
 */

const HEADER = "<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->";

/** Storybook's id for a title (its `sanitize`), so a link reaches the entry's docs page. */
const storyId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

const docsLink = (title: string) => `[Storybook](${STORYBOOK_URL}?path=/docs/${storyId(title)}--docs)`;
const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");
const code = (text: string) => (text ? `\`${text.replace(/`/g, "'")}\`` : "");
const slug = (text: string) => storyId(text) || "other";

function deprecatedNote({ since, replacement, removal }: NonNullable<ManifestExport["deprecated"]>) {
  return `**Deprecated** since ${since}, removed in ${removal}. ${replacement}`;
}

function propsTable(props: ManifestProp[]): string[] {
  if (props.length === 0) return [];
  const lines = ["", "| Prop | Type | Default | What it is |", "|---|---|---|---|"];
  for (const prop of props) {
    const name = `${code(prop.name)}${prop.required ? " (required)" : ""}`;
    const about = prop.deprecated ? deprecatedNote(prop.deprecated) : prop.description;
    const type = prop.values ? `${code(prop.type)}: ${prop.values.map(code).join(", ")}` : code(prop.type);
    lines.push(`| ${name} | ${cell(type)} | ${cell(code(prop.default ?? ""))} | ${cell(about)} |`);
  }
  return lines;
}

function inherits(entry: ManifestExport): string[] {
  return entry.inherits?.length ? ["", `Also takes the props of: ${entry.inherits.map(code).join(", ")}.`] : [];
}

/** The section and group of a Storybook title: `Components/Forms/Input` → `Forms`. */
function groupOf(entry: ManifestExport): string {
  const parts = entry.storybook?.split("/") ?? [];
  if (parts[0] === "Components" && parts.length > 2) return parts[1];
  if (parts[0] === "Primitives") return "Primitives";
  return "Other";
}

interface ComponentFamily {
  root: ManifestExport;
  parts: ManifestExport[];
}

/**
 * Components with their parts: a part is a component without a Storybook entry
 * of its own, declared in the same file as one that has one (`AccordionItem`
 * with `Accordion`).
 */
function families(manifest: Manifest): Map<string, ComponentFamily[]> {
  const components = manifest.exports.filter((entry) => entry.kind === "component");
  const roots = components.filter((entry) => entry.storybook && !entry.storybook.startsWith("Examples/"));
  const byRoot = new Map<ManifestExport, ManifestExport[]>(roots.map((root) => [root, []]));
  for (const entry of components) {
    if (byRoot.has(entry)) continue;
    // Its family: the one root in its file; where a file has several, the one whose name
    // it starts with, the longest (`PromptInputSubmit` is `PromptInput`'s, not `AttachmentChip`'s).
    const inFile = roots.filter((candidate) => candidate.source === entry.source);
    const root =
      inFile.length === 1
        ? inFile[0]
        : inFile.filter((candidate) => entry.name.startsWith(candidate.name)).sort((a, b) => b.name.length - a.name.length)[0];
    if (root) byRoot.get(root)!.push(entry);
    else byRoot.set(entry, []);
  }
  const groups = new Map<string, ComponentFamily[]>();
  for (const [root, parts] of byRoot) {
    const group = groupOf(root);
    groups.set(group, [...(groups.get(group) ?? []), { root, parts }]);
  }
  return new Map(
    [...groups]
      .sort(([a], [b]) => (a === "Other" ? 1 : b === "Other" ? -1 : byText(a, b)))
      .map(([group, list]) => [group, list.sort((a, b) => byText(a.root.name, b.root.name))]),
  );
}

function importLine(entry: ManifestExport) {
  return `\`import { ${entry.name} } from "${entry.from}";\``;
}

function componentSection(entry: ManifestExport, level: string): string[] {
  const lines = ["", `${level} ${entry.name}`, ""];
  if (entry.deprecated) lines.push(deprecatedNote(entry.deprecated), "");
  if (entry.description) lines.push(entry.description, "");
  lines.push([importLine(entry), entry.storybook ? docsLink(entry.storybook) : ""].filter(Boolean).join(" · "));
  lines.push(...propsTable(entry.props ?? []), ...inherits(entry));
  return lines;
}

function componentsIndex(groups: Map<string, ComponentFamily[]>): string {
  const lines = [
    HEADER,
    "",
    "# Components",
    "",
    "Every component of `@ki4jlu/design-system`, by its group in Storybook, with one sentence on what it is for.",
    "The props of each are in the group's file. Page layouts are in [templates.md](./templates.md).",
  ];
  for (const [group, list] of groups) {
    lines.push("", `## ${group}`, "", `Props: [components/${slug(group)}.md](./components/${slug(group)}.md)`, "");
    for (const { root, parts } of list) {
      const about = root.deprecated ? `**Deprecated**, ${root.deprecated.replacement}` : root.description;
      const withParts = parts.length ? ` Parts: ${parts.map((part) => code(part.name)).join(", ")}.` : "";
      lines.push(`- ${code(root.name)} — ${about}${withParts}`.trimEnd());
    }
  }
  return `${lines.join("\n")}\n`;
}

function componentsGroup(group: string, list: ComponentFamily[]): string {
  const lines = [HEADER, "", `# ${group}`, "", "Props declared in the design system; see [the index](../components.md)."];
  for (const { root, parts } of list) {
    lines.push(...componentSection(root, "##"));
    for (const part of parts) lines.push(...componentSection(part, "###"));
  }
  return `${lines.join("\n")}\n`;
}

function templates(manifest: Manifest): string {
  const lines = [
    HEADER,
    "",
    "# Templates",
    "",
    "A template is a page layout with slots and no product content. Start every page from one: pick it by",
    "what its sentence says the page is, fill its slots, and put components only into slots.",
    "A slot of kind `node` takes content; `structured` takes data that holds content.",
  ];
  for (const entry of manifest.exports.filter((e) => e.kind === "template")) {
    lines.push("", `## ${entry.name}`, "");
    if (entry.description) lines.push(entry.description, "");
    lines.push([importLine(entry), entry.storybook ? docsLink(entry.storybook) : ""].filter(Boolean).join(" · "));
    const props = entry.props ?? [];
    const slots = props.filter((prop) => prop.slot);
    lines.push("", "### Slots", "", "| Slot | Kind | Required | What goes in |", "|---|---|---|---|");
    for (const slot of slots) {
      lines.push(`| ${code(slot.name)} | ${slot.slot} | ${slot.required ? "yes" : "no"} | ${cell(slot.description)} |`);
    }
    const rest = props.filter((prop) => !prop.slot);
    if (rest.length) lines.push("", "### Other props", ...propsTable(rest));
    lines.push(...inherits(entry));
  }
  return `${lines.join("\n")}\n`;
}

function tokens(manifest: Manifest): string {
  const lines = [
    HEADER,
    "",
    "# Tokens",
    "",
    "Every colour, type style, distance, width, radius and shadow an app may use, as the class (or",
    "variable) to write. No other value: no hex, no `rgb()`, no Tailwind palette class (blue, gray, …),",
    "no arbitrary value (`p-[13px]`). Colours switch with light and dark on their own.",
  ];
  let section = "";
  let group = "";
  for (const token of manifest.tokens) {
    if (token.section !== section) {
      section = token.section;
      group = "";
      lines.push("", `## ${section}`);
    }
    if (token.group !== group) {
      group = token.group;
      if (group !== section) lines.push("", `### ${group}`);
      lines.push("", "| Use | For | Value |", "|---|---|---|");
    }
    lines.push(`| ${token.use.map(code).join(" ")} | ${cell(token.purpose)} | ${cell(code(token.value ?? ""))} |`);
  }
  return `${lines.join("\n")}\n`;
}

function deprecations(manifest: Manifest): string {
  const lines = [
    HEADER,
    "",
    "# Deprecated APIs",
    "",
    "Do not write any of these. The lint rule `design-system/no-deprecated` reports them in an app.",
    "",
    "| API | Since | Removed in | Use instead |",
    "|---|---|---|---|",
  ];
  for (const [name, note] of Object.entries(manifest.deprecations.exports)) {
    lines.push(`| ${code(name)} | ${note.since} | ${note.removal} | ${cell(note.replacement)} |`);
  }
  for (const [component, props] of Object.entries(manifest.deprecations.props)) {
    for (const [prop, note] of Object.entries(props)) {
      lines.push(`| ${code(`<${component} ${prop}>`)} | ${note.since} | ${note.removal} | ${cell(note.replacement)} |`);
    }
  }
  return `${lines.join("\n")}\n`;
}

function helpers(manifest: Manifest): string {
  const lines = [HEADER, "", "# Hooks, functions and constants", "", "Exports that are not components. Types are in the manifest."];
  const kinds: [ManifestExport["kind"], string][] = [
    ["hook", "Hooks"],
    ["function", "Functions"],
    ["constant", "Constants"],
  ];
  for (const [kind, title] of kinds) {
    lines.push("", `## ${title}`, "");
    for (const entry of manifest.exports.filter((e) => e.kind === kind)) {
      const about = entry.deprecated ? deprecatedNote(entry.deprecated) : entry.description;
      lines.push(`- ${code(entry.name)} (\`${entry.from}\`)${about ? ` — ${about}` : ""}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

/** Every reference file, by its path inside the skill's folder. */
export function skillReferences(manifest: Manifest): Record<string, string> {
  const groups = families(manifest);
  return {
    "references/templates.md": templates(manifest),
    "references/components.md": componentsIndex(groups),
    ...Object.fromEntries([...groups].map(([group, list]) => [`references/components/${slug(group)}.md`, componentsGroup(group, list)])),
    "references/helpers.md": helpers(manifest),
    "references/tokens.md": tokens(manifest),
    "references/deprecations.md": deprecations(manifest),
  };
}
