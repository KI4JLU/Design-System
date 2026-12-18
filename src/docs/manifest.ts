import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { summarize } from "./catalog.ts";
import type { Deprecation, Deprecations } from "./deprecations.ts";
import { slotKind } from "./slot-kind.ts";
import { parseTokens } from "./tokens.ts";

/*
 * The package's public API as data, read from the source: every export of both
 * entry points, the props of every component, the slots of every template, the
 * tokens and the deprecations. It ships as `@ki4jlu/design-system/manifest.json`
 * so that an agent in a consumer can read it from `node_modules`; the consumer
 * skill's reference files are written from it (`skillReferences`).
 *
 * Runs in Node only (`scripts/manifest.mjs` and the test), never in a page.
 * Nothing in it is written by hand: a changed comment, prop or token makes the
 * committed file stale, and `src/docs/manifest.test.ts` fails.
 */

export const MANIFEST_FILE = "manifest/design-system.json";
export const SKILL_DIR = "skills/jlu-design-system";
export const STORYBOOK_URL = "https://ki4jlu.github.io/Design-System/";

export type ExportKind = "component" | "template" | "hook" | "function" | "constant" | "type";

export interface ManifestProp {
  name: string;
  /** The type as written in the source, or as TypeScript prints it where nothing is written. */
  type: string;
  required: boolean;
  /** For a type that names a set of literals (`AlertTone`): the literals. */
  values?: string[];
  /** The value the component destructures it with, as written. */
  default?: string;
  /** The first sentence of its comment. */
  description: string;
  deprecated?: Deprecation;
  /** For a template: `node` takes content directly, `structured` takes data that holds content (`@slot`). */
  slot?: "node" | "structured";
}

export interface ManifestExport {
  name: string;
  /** The entry point it is imported from: `@ki4jlu/design-system` or `@ki4jlu/design-system/a2ui`. */
  from: string;
  kind: ExportKind;
  /** The first sentence of its JSDoc, else of its MDX guide. */
  description: string;
  /** The file it is declared in. */
  source: string;
  /** Its Storybook entry (`Components/Actions/Button`), for a component with stories. */
  storybook?: string;
  deprecated?: Deprecation;
  /** For a component: the props declared in this package. */
  props?: ManifestProp[];
  /** For a component: the packages whose props it also passes on (`react` for DOM attributes). */
  inherits?: string[];
}

export interface ManifestToken {
  name: string;
  section: string;
  group: string;
  purpose: string;
  /** How a component writes it: `bg-primary`, `var(--color-category-1)`. */
  use: string[];
  /** Left out for colours and shadows: theirs differs per theme. */
  value?: string;
  /** For text on a colour: the token it is set on. */
  on?: string;
}

export interface Manifest {
  $comment: string;
  package: string;
  entryPoints: Record<string, string>;
  exports: ManifestExport[];
  tokens: ManifestToken[];
  deprecations: Deprecations;
}

const PACKAGE = "@ki4jlu/design-system";
const ENTRIES: [from: string, file: string][] = [
  [PACKAGE, "src/index.ts"],
  [`${PACKAGE}/a2ui`, "src/a2ui/index.ts"],
];

/** A fixed order, not the machine's locale: the committed file must not depend on it. */
export const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
const posix = (file: string) => file.split(path.sep).join("/");

/** The JSDoc text without its tags. */
const docText = (parts: readonly ts.SymbolDisplayPart[]) => ts.displayPartsToString([...parts]);

/** The opening sentence of a guide: the paragraph under its `# Title`, as `catalog.ts` reads it. */
function guideSentence(file: string): string {
  if (!existsSync(file)) return "";
  const body = readFileSync(file, "utf8").split(/^# .*$/m)[1] ?? "";
  return summarize(body.split(/\n\s*\n/).find((block) => /^[A-Za-z`*„"]/.test(block.trim())));
}

interface StoryMeta {
  title: string;
  /** The stories file's name without `.stories.tsx`. */
  base: string;
  /** The JSDoc above `meta`. */
  description: string;
}

/** Per component, the `meta` of the stories files that name it (`{ title, component }`). */
function storyMetas(program: ts.Program, src: string): Map<string, StoryMeta[]> {
  const metas = new Map<string, StoryMeta[]>();
  for (const file of program.getSourceFiles()) {
    if (!file.fileName.startsWith(src) || !file.fileName.endsWith(".stories.tsx")) continue;
    const base = path.posix.basename(file.fileName, ".stories.tsx");
    const visit = (node: ts.Node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const property = (key: string) =>
          node.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && p.name.getText(file) === key)?.initializer;
        const title = property("title");
        const component = property("component");
        if (title && ts.isStringLiteral(title) && (!component || ts.isIdentifier(component))) {
          // Without `component`, the entry is the component its title names (`Tree Grid` → `TreeGrid`).
          const named = component && ts.isIdentifier(component) ? component.text : title.text.split("/").pop()!.replace(/[^A-Za-z0-9]/g, "");
          const statement = ts.findAncestor(node, ts.isVariableStatement);
          const docs = statement ? ts.getJSDocCommentsAndTags(statement).filter(ts.isJSDoc) : [];
          const description = summarize(docs.map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? "").join("\n\n"));
          metas.set(named, [...(metas.get(named) ?? []), { title: title.text, base, description }]);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  return metas;
}

/** A component's own stories: the file named like its source, else the first outside `Examples/`. */
function ownStories(metas: StoryMeta[] | undefined, source: string): StoryMeta | undefined {
  const base = path.posix.basename(source).replace(/\.tsx?$/, "");
  return metas?.find((meta) => meta.base === base) ?? metas?.find((meta) => !meta.title.startsWith("Examples/"));
}

/** JSDoc on an `export { … }` of an entry point: it speaks of the first name it exports. */
function exportStatementDocs(program: ts.Program, files: string[]): Map<string, string> {
  const docs = new Map<string, string>();
  for (const file of files) {
    for (const statement of program.getSourceFile(file)!.statements) {
      if (!ts.isExportDeclaration(statement) || !statement.exportClause || !ts.isNamedExports(statement.exportClause)) continue;
      const comment = ts.getJSDocCommentsAndTags(statement).filter(ts.isJSDoc).map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? "").join("\n\n");
      const first = statement.exportClause.elements.find((element) => !element.isTypeOnly);
      if (comment && first) docs.set(first.name.text, summarize(comment));
    }
  }
  return docs;
}

/** The function a component is: itself, or the one passed to `forwardRef` / `memo`. */
function componentFunction(declaration: ts.Declaration): ts.SignatureDeclaration | undefined {
  let node: ts.Node | undefined = ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
  while (node) {
    if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) return node;
    if (ts.isCallExpression(node)) node = node.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a) || ts.isCallExpression(a));
    else if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) node = node.expression;
    else return undefined;
  }
  return undefined;
}

/** The defaults a component destructures its props with. */
function propDefaults(declaration: ts.Declaration): Map<string, string> {
  const defaults = new Map<string, string>();
  const pattern = componentFunction(declaration)?.parameters[0]?.name;
  if (!pattern || !ts.isObjectBindingPattern(pattern)) return defaults;
  for (const element of pattern.elements) {
    if (!element.initializer || element.dotDotDotToken) continue;
    const name = (element.propertyName ?? element.name).getText();
    defaults.set(name, oneLine(element.initializer.getText()));
  }
  return defaults;
}

/** `node_modules/@radix-ui/react-dialog/…` → `@radix-ui/react-dialog`; `@types/react` → `react`. */
function packageOf(fileName: string): string | undefined {
  const match = /node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(fileName.slice(fileName.lastIndexOf("node_modules/")));
  if (!match) return fileName.includes("/typescript/lib/") ? "dom" : undefined;
  return match[1].replace(/^@types\/(?:(.+)__)?/, (_, scope?: string) => (scope ? `@${scope}/` : ""));
}

/** The manifest, read from the source under `root`. */
export function buildManifest(root = process.cwd()): Manifest {
  const files = ENTRIES.map(([, file]) => path.join(root, file));
  const storyFiles = ts.sys
    .readDirectory(path.join(root, "src"), [".tsx"], ["**/vendor/**"], ["**/*.stories.tsx"]);
  const program = ts.createProgram([...files, ...storyFiles], {
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2023,
  });
  const checker = program.getTypeChecker();
  // TypeScript writes file names with forward slashes, on Windows too.
  const src = `${posix(path.join(root, "src"))}/`;
  // A file's path from the repository root. TypeScript names files by their real path, so a
  // symlinked node_modules (a worktree's) would lie outside the root: map it back by its own.
  const rootReal = posix(realpathSync(root));
  const modules = path.join(root, "node_modules");
  const modulesReal = existsSync(modules) ? posix(realpathSync(modules)) : undefined;
  const relative = (fileName: string) => {
    const real = posix(realpathSync(fileName));
    if (modulesReal && real.startsWith(`${modulesReal}/`)) return `node_modules/${real.slice(modulesReal.length + 1)}`;
    return path.posix.relative(rootReal, real);
  };
  const ownDeclarations = (symbol: ts.Symbol) => (symbol.declarations ?? []).filter((d) => d.getSourceFile().fileName.startsWith(src));
  const deprecations = JSON.parse(readFileSync(path.join(root, "eslint-plugin/deprecations.json"), "utf8")) as Deprecations;
  const metas = storyMetas(program, src);
  const statementDocs = exportStatementDocs(program, files);

  const exports: ManifestExport[] = [];
  const seen = new Set<string>();
  for (const [from, file] of ENTRIES) {
    const module = checker.getSymbolAtLocation(program.getSourceFile(path.join(root, file))!)!;
    for (const exported of checker.getExportsOfModule(module)) {
      const name = exported.getName();
      if (seen.has(name)) continue;
      seen.add(name);
      const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
      if (!declaration) continue;
      const sourceFile = declaration.getSourceFile().fileName;
      const entry: ManifestExport = {
        name,
        from,
        kind: "constant",
        description: summarize(docText(symbol.getDocumentationComment(checker))),
        source: relative(sourceFile),
      };
      const deprecated = deprecations.exports[name];
      if (deprecated) entry.deprecated = deprecated;

      const signature = symbol.valueDeclaration
        ? checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration).getCallSignatures()[0]
        : undefined;
      if (!symbol.valueDeclaration) entry.kind = "type";
      else if (signature && /^[A-Z]/.test(name)) {
        const stories = ownStories(metas.get(name), entry.source);
        entry.kind = stories?.title.startsWith("Templates/") ? "template" : "component";
        if (stories) entry.storybook = stories.title;
        // In the order of the card on `Components overview` (catalog.ts), then the props' interface.
        entry.description ||=
          statementDocs.get(name) ||
          stories?.description ||
          guideSentence(sourceFile.replace(/\.tsx?$/, ".mdx")) ||
          propsDocs(name);
        Object.assign(entry, componentProps(signature, symbol.valueDeclaration, name, entry.kind === "template"));
      } else if (signature) entry.kind = /^use[A-Z]/.test(name) ? "hook" : "function";
      exports.push(entry);
    }
  }

  /** The literals of a union of string, number or boolean literals; `boolean` alone is none. */
  function literals(type: ts.Type): string[] | undefined {
    if (!type.isUnion() || type.flags & ts.TypeFlags.Boolean) return undefined;
    const parts = type.types;
    if (!parts.every((part) => part.flags & (ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.BooleanLiteral))) return undefined;
    return parts.map((part) => checker.typeToString(part));
  }

  function propsDocs(name: string): string {
    const props = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(files[0])!)!).find((s) => s.getName() === `${name}Props`);
    if (!props) return "";
    const symbol = props.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(props) : props;
    return summarize(docText(symbol.getDocumentationComment(checker)));
  }

  function componentProps(signature: ts.Signature, declaration: ts.Declaration, component: string, template: boolean) {
    const [parameter] = signature.getParameters();
    if (!parameter) return { props: [] };
    const type = checker.getTypeOfSymbolAtLocation(parameter, declaration);
    // A union of prop shapes: a prop is required only where every shape requires it.
    const shapes = type.isUnion() ? type.types : [type];
    const defaults = propDefaults(declaration);
    const props = new Map<string, ManifestProp & { shapes: number }>();
    const inherits = new Set<string>();
    for (const shape of shapes) {
      for (const prop of checker.getPropertiesOfType(shape)) {
        const name = prop.getName();
        const own = ownDeclarations(prop);
        if (own.length === 0) {
          const where = prop.declarations?.[0] && packageOf(prop.declarations[0].getSourceFile().fileName);
          if (where) inherits.add(where);
          continue;
        }
        const propType = checker.getTypeOfSymbolAtLocation(prop, declaration);
        // `never` or `undefined` locks a prop out of one shape of a union: it takes nothing there.
        const taken = checker.getNonNullableType(propType);
        if (taken.flags & ts.TypeFlags.Never) continue;
        const required = !(prop.flags & ts.SymbolFlags.Optional);
        const typeNode = own.map((d) => (ts.isPropertySignature(d) || ts.isPropertyDeclaration(d) ? d.type : undefined)).find(Boolean);
        const typeText = oneLine(
          typeNode ? typeNode.getText() : checker.typeToString(taken, declaration, ts.TypeFormatFlags.NoTruncation),
        );
        const values = literals(taken);
        const known = props.get(name);
        if (known) {
          // Another shape's type for the same prop: it takes either.
          if (!known.type.split(" | ").includes(typeText)) known.type = `${known.type} | ${typeText}`;
          if (known.values && values) known.values = [...new Set([...known.values, ...values])];
          known.required &&= required;
          known.shapes += 1;
          continue;
        }
        const tags = own.flatMap((d) => [...ts.getJSDocTags(d)]);
        const entry: ManifestProp & { shapes: number } = {
          name,
          type: typeText,
          required,
          description: summarize(docText(prop.getDocumentationComment(checker))),
          shapes: 1,
        };
        if (values && values.join(" | ") !== typeText) entry.values = values;
        if (defaults.has(name)) entry.default = defaults.get(name);
        const deprecated = deprecations.props[component]?.[name];
        if (deprecated) entry.deprecated = deprecated;
        const slot = template && !deprecated && slotKind(typeText, tags.some((tag) => tag.tagName.text === "slot"));
        if (slot) entry.slot = slot;
        props.set(name, entry);
      }
    }
    return {
      props: [...props.values()].map(({ shapes: count, ...prop }) => ({
        ...prop,
        // Missing from a shape: optional overall.
        required: prop.required && count === shapes.length,
      })),
      ...(inherits.size > 0 ? { inherits: [...inherits].sort(byText) } : {}),
    };
  }

  const tokens: ManifestToken[] = parseTokens(readFileSync(path.join(root, "src/tokens.css"), "utf8")).sections.flatMap((section) =>
    section.groups.flatMap((group) =>
      group.tokens.map((token) => {
        const values = section.name !== "Colours" && section.name !== "Elevation";
        const value = [token.value, ...Object.values(token.parts)].join(" / ");
        return {
          name: token.name,
          section: section.name,
          group: group.name,
          purpose: token.purpose,
          use: token.use,
          ...(values ? { value } : {}),
          ...(token.on ? { on: token.on } : {}),
        };
      }),
    ),
  );

  return {
    $comment: "Generated from the source by `node scripts/manifest.mjs`. Do not edit.",
    package: PACKAGE,
    entryPoints: Object.fromEntries(ENTRIES),
    exports: exports.sort((a, b) => byText(a.name, b.name)),
    tokens,
    deprecations,
  };
}

export const serializeManifest = (manifest: Manifest) => `${JSON.stringify(manifest, null, 2)}\n`;
