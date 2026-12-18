import path from "node:path";
import ts from "typescript";

/*
 * Every deprecated export of the package and every deprecated prop of an
 * exported component, read from the `@deprecated` notes in the source. A note
 * reads `@deprecated <since> — <what to use instead>. Removed in <version>.`
 * Runs in Node only (the test and `scripts/deprecations.mjs`), never in a page.
 */

export interface Deprecation {
  since: string;
  /** What to use instead, as Markdown. */
  replacement: string;
  /** The version the API is gone in, set by hand when it is deprecated. */
  removal: string;
}

export interface Deprecations {
  exports: Record<string, Deprecation>;
  /** Per component, its deprecated props. */
  props: Record<string, Record<string, Deprecation>>;
}

export const DEPRECATIONS_FILE = "eslint-plugin/deprecations.json";

/** The package's public entry points; a name is listed once, as the root exports it. */
const ENTRIES = ["src/index.ts", "src/a2ui/index.ts"];

const NOTE = /^(\d+\.\d+\.\d+) — ([\s\S]+?)\s+Removed in (\d+\.\d+\.\d+)\.$/;

const text = (comment: string | readonly ts.SymbolDisplayPart[] | ts.NodeArray<ts.JSDocComment> | undefined) =>
  (typeof comment === "string" ? comment : (comment ?? []).map((part) => part.text).join("")).replace(/\s+/g, " ").trim();

const sorted = <T>(object: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

/** The parsed notes, and `malformed`: where a note does not follow the form. */
export function collectDeprecations(root = process.cwd()): { deprecations: Deprecations; malformed: string[] } {
  const entries = ENTRIES.map((entry) => path.join(root, entry));
  const program = ts.createProgram(entries, { jsx: ts.JsxEmit.ReactJSX, strict: true, skipLibCheck: true, noEmit: true });
  const checker = program.getTypeChecker();
  // TypeScript writes file names with forward slashes, on Windows too.
  const src = `${path.join(root, "src").split(path.sep).join("/")}/`;
  const exports: Record<string, Deprecation> = {};
  const props: Record<string, Record<string, Deprecation>> = {};
  const malformed = new Set<string>();

  const read = (symbol: ts.Symbol, where: string): Deprecation | undefined => {
    // Only notes in this package: React's own deprecated DOM props are not ours to list.
    const declarations = (symbol.declarations ?? []).filter((d) => d.getSourceFile().fileName.startsWith(src));
    const tag = declarations.flatMap((d) => [...ts.getJSDocTags(d)]).find((t) => t.tagName.text === "deprecated");
    if (!tag) return undefined;
    const note = text(tag.comment);
    const match = NOTE.exec(note);
    if (!match) {
      malformed.add(`${where}: "${note}"`);
      return undefined;
    }
    return { since: match[1], replacement: match[2], removal: match[3] };
  };

  const symbols = entries.flatMap((entry) => checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)!)!));
  for (const exported of symbols) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const name = exported.getName();
    const own = read(symbol, name);
    if (own) exports[name] = own;
    // A component: an exported value with a capital name, called with its props.
    const declaration = symbol.valueDeclaration;
    if (!declaration || !/^[A-Z]/.test(name)) continue;
    const [parameter] = checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures()[0]?.getParameters() ?? [];
    if (!parameter) continue;
    for (const prop of checker.getTypeOfSymbolAtLocation(parameter, declaration).getProperties()) {
      const found = read(prop, `${name}.${prop.getName()}`);
      if (found) (props[name] ??= {})[prop.getName()] = found;
    }
  }
  return {
    deprecations: {
      exports: sorted(exports),
      props: sorted(Object.fromEntries(Object.entries(props).map(([name, list]) => [name, sorted(list)]))),
    },
    malformed: [...malformed],
  };
}

export const serializeDeprecations = (deprecations: Deprecations) => `${JSON.stringify(deprecations, null, 2)}\n`;
