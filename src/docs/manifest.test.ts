import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { buildManifest, MANIFEST_FILE, serializeManifest, SKILL_DIR } from "./manifest";
import { skillReferences } from "./skill-references";

const manifest = buildManifest();
const references = skillReferences(manifest);
const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const filesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesIn(join(dir, entry.name)) : [join(dir, entry.name)],
  );

describe("manifest", () => {
  it(`${MANIFEST_FILE} matches the source (node scripts/manifest.mjs)`, () => {
    expect(read(MANIFEST_FILE)).toBe(serializeManifest(manifest));
  });

  it(`${SKILL_DIR}/references matches the manifest (node scripts/manifest.mjs)`, () => {
    const committed = filesIn(join(SKILL_DIR, "references")).map((file) => relative(SKILL_DIR, file).split("\\").join("/"));
    expect(committed.sort()).toEqual(Object.keys(references).sort());
    for (const [file, text] of Object.entries(references)) expect(read(join(SKILL_DIR, file)), file).toBe(text);
  });

  it("lists every template of Storybook's Templates section, each with its slots", () => {
    const templates = manifest.exports.filter((entry) => entry.kind === "template");
    expect(templates.length).toBeGreaterThanOrEqual(8);
    for (const template of templates) expect(template.props?.some((prop) => prop.slot), template.name).toBe(true);
  });

  it("keeps a prop's type from every shape of a union of props", () => {
    // FileDropzone: uncontrolled locks `over` and `onDrop` out (`undefined`, `never`); controlled takes them.
    const props = manifest.exports.find((entry) => entry.name === "FileDropzone")?.props ?? [];
    expect(props.find((prop) => prop.name === "over")).toMatchObject({ type: "boolean", required: false });
    expect(props.find((prop) => prop.name === "onDrop")?.type).toMatch(/DragEventHandler/);
  });

  it("files a part under its own component where one file holds several", () => {
    const index = references["references/components.md"];
    expect(index).toMatch(/^- `PromptInput` — .*Parts: .*`PromptInputSubmit`/m);
    expect(index).not.toMatch(/^- `AttachmentChip` — .*Parts:/m);
  });

  it("ships with the package, the manifest under its own export", () => {
    const pkg = JSON.parse(read("package.json")) as { files: string[]; exports: Record<string, unknown> };
    expect(pkg.files).toEqual(expect.arrayContaining([MANIFEST_FILE.split("/")[0], SKILL_DIR.split("/")[0]]));
    expect(pkg.exports["./manifest.json"]).toBe(`./${MANIFEST_FILE}`);
  });
});
