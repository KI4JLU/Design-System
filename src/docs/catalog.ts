/*
 * The data behind the generated documentation pages (`Introduction`,
 * `Components overview`). Nothing here is written by hand and nothing is
 * committed: Storybook itself produces both files, in `storybook dev` and in
 * the static build.
 *
 * - `index.json` — every sidebar entry, already in sidebar order (`storySort`
 *   in .storybook/preview.tsx).
 * - `manifests/components.json` — per stories file the component's JSDoc
 *   description, its props and its stories (`features.componentsManifest` in
 *   .storybook/main.ts).
 *
 * So a component that is added, renamed, moved to another group or given a
 * description shows up on those pages with no further edit.
 */

/** One entry of Storybook's `index.json`. */
export interface IndexEntry {
  id: string;
  title: string;
  name: string;
  type: "docs" | "story";
  tags?: string[];
}

/** One component of Storybook's `manifests/components.json`, as far as the pages read it. */
export interface ManifestComponent {
  id: string;
  name: string;
  description?: string;
  reactDocgen?: { description?: string };
  stories?: unknown[];
  docs?: Record<string, { content?: string }>;
}

export interface CatalogItem {
  /** The component's Storybook id, e.g. `components-actions-button`. */
  id: string;
  /** Its name in the sidebar: the last part of the title. */
  name: string;
  /** One sentence on what it is for (see `summary`); empty when there is none. */
  summary: string;
  /**
   * Where the card leads: the docs page, or the first story without one. The
   * `./` makes it Storybook's own address (the manager), not the preview
   * iframe's, so it also works copied or in a new tab.
   */
  href: string;
  stories: number;
  /** Whether a written guide (an MDX page) is attached, beyond the generated page. */
  guide: boolean;
}

export interface CatalogGroup {
  /** The sidebar group inside the section (`Forms`); empty for a section without groups. */
  name: string;
  items: CatalogItem[];
}

export interface CatalogSection {
  /** The top-level sidebar section: `Components`, `Primitives`, `Templates`. */
  name: string;
  groups: CatalogGroup[];
}

/** The sidebar sections that hold building blocks, in the order the pages show them. */
export const CATALOG_SECTIONS = ["Components", "Primitives", "Templates"] as const;

const ABBREVIATION = /\b(e\.g|i\.e|etc|vs|cf)\.$/i;

/**
 * The first sentence of a JSDoc description, on one line and as plain text
 * (markdown's `**` goes; `code` stays for the card to set). A full stop inside
 * `code` or after an abbreviation does not end it; a paragraph that leads
 * into a list („… in two layouts:") ends in a full stop instead.
 */
export function summarize(description: string | undefined): string {
  const paragraph = (description ?? "")
    .trim()
    .split(/\n\s*\n/)[0]
    .replace(/\s+/g, " ")
    .replace(/\*\*/g, "")
    .replace(/:$/, ".");
  let inCode = false;
  for (let i = 0; i < paragraph.length; i++) {
    const char = paragraph[i];
    if (char === "`") inCode = !inCode;
    if (inCode || !".!?".includes(char)) continue;
    const next = paragraph[i + 1];
    if (next !== undefined && next !== " ") continue;
    const sentence = paragraph.slice(0, i + 1);
    if (!ABBREVIATION.test(sentence)) return sentence;
  }
  return paragraph;
}

/**
 * The first prose sentence of an attached MDX page: the paragraph under its
 * `# Title`. Only a template may take its sentence from there: its page is a
 * written anatomy guide that opens with it. A component's guide holds only
 * guidance; its sentence is JSDoc.
 */
function guideSummary(component: ManifestComponent | undefined): string {
  const content = Object.values(component?.docs ?? {})[0]?.content ?? "";
  const body = content.split(/^# .*$/m)[1] ?? "";
  const paragraph = body.split(/\n\s*\n/).find((block) => /^[A-Za-z`*„"]/.test(block.trim()));
  return summarize(paragraph);
}

/**
 * What a card says, in the order Storybook's own docs page uses for its
 * opening text: the JSDoc on the stories file's `meta` (it describes the
 * sidebar entry — needed where one entry is a set of parts, `Sharing`, or one
 * view of a component, `Mobile Shell`), else the JSDoc on the component
 * itself — for a template, else the first sentence of its page.
 */
function summary(component: ManifestComponent | undefined, section: string): string {
  return (
    summarize(component?.description) ||
    summarize(component?.reactDocgen?.description) ||
    (section === "Templates" ? guideSummary(component) : "")
  );
}

/**
 * The building blocks, grouped as in the sidebar and in its order. Only titles
 * that have stories count: a docs-only page is no component. Nor is an entry
 * tagged `view`, which shows a building block that has its own entry.
 */
export function buildCatalog(
  entries: Record<string, IndexEntry>,
  components: Record<string, ManifestComponent>,
): CatalogSection[] {
  const sections = new Map<string, Map<string, CatalogItem[]>>(CATALOG_SECTIONS.map((name) => [name, new Map()]));
  const byTitle = new Map<string, IndexEntry[]>();
  for (const entry of Object.values(entries)) {
    const list = byTitle.get(entry.title);
    if (list) list.push(entry);
    else byTitle.set(entry.title, [entry]);
  }
  for (const [title, list] of byTitle) {
    const parts = title.split("/");
    const groups = sections.get(parts[0]);
    const firstStory = list.find((entry) => entry.type === "story");
    if (!groups || parts.length < 2 || !firstStory || firstStory.tags?.includes("view")) continue;
    const id = firstStory.id.split("--")[0];
    const component = components[id];
    const docs = list.find((entry) => entry.type === "docs");
    const group = parts.length > 2 ? parts.slice(1, -1).join(" / ") : "";
    const item: CatalogItem = {
      id,
      name: parts[parts.length - 1],
      summary: summary(component, parts[0]),
      href: docs ? `./?path=/docs/${docs.id}` : `./?path=/story/${firstStory.id}`,
      stories: list.filter((entry) => entry.type === "story").length,
      guide: Object.keys(component?.docs ?? {}).length > 0,
    };
    const items = groups.get(group);
    if (items) items.push(item);
    else groups.set(group, [item]);
  }
  return [...sections]
    .map(([name, groups]) => ({ name, groups: [...groups].map(([group, items]) => ({ name: group, items })) }))
    .filter((section) => section.groups.length > 0);
}

/** How many building blocks a section holds. */
export function countItems(section: CatalogSection | undefined): number {
  return section?.groups.reduce((sum, group) => sum + group.items.length, 0) ?? 0;
}

async function json<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return (await response.json()) as T;
}

/**
 * One request shared by everything on the page, kept once it succeeded. A
 * failed one is not kept, so the next page tries again; in `storybook dev`
 * none is, because the index changes while the preview stays open.
 */
function shared<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  const drop = () => (pending = undefined);
  return () => {
    if (!pending) {
      pending = load();
      pending.then(() => import.meta.env.DEV && drop(), drop);
    }
    return pending;
  };
}

// The URLs are relative to the preview iframe, so they hold under any base path
// (GitHub Pages serves the Storybook from `/Design-System/`).
export const loadIndex = shared(() => json<{ entries: Record<string, IndexEntry> }>("index.json"));
const loadManifest = shared(() =>
  json<{ components: Record<string, ManifestComponent> }>("manifests/components.json"),
);

/** The catalog of this Storybook. */
export async function loadCatalog(): Promise<CatalogSection[]> {
  const [index, manifest] = await Promise.all([loadIndex(), loadManifest()]);
  return buildCatalog(index.entries, manifest.components);
}

/** How many building blocks a section of this Storybook holds — from the index alone, without the large manifest. */
export async function loadCount(section: string): Promise<number> {
  const { entries } = await loadIndex();
  return countItems(buildCatalog(entries, {}).find((entry) => entry.name === section));
}
