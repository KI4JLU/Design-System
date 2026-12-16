import { useMemo, type ReactNode } from "react";
import { Stack } from "../components/stack";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/table";
import { cn } from "../lib/utils";
import { Sentence } from "./markdown-sentence";
import { contrast, resolveTokens, type Theme } from "./token-probe";
import { parseTokens, type Token, type TokenGroup, type TokenSection } from "./tokens";

/*
 * The tables on the `Tokens` page: every token of src/tokens.css with a sample
 * drawn from its real value. Nothing is listed here by hand (see ./tokens.ts).
 */

type Values = Record<Theme, Map<string, string>>;

const THEMES: { theme: Theme; label: string }[] = [
  { theme: "light", label: "Light" },
  { theme: "dark", label: "Dark" },
];

/** A colour: a filled box, or for text on a colour an „Aa" on that colour with its contrast. */
function ColorSample({ token, values }: { token: Token; values: Map<string, string> }) {
  const color = values.get(token.name)!;
  const ground = token.on && values.get(token.on)!;
  return (
    <div className="flex flex-col gap-1">
      <span
        aria-hidden="true"
        className="forced-color-adjust-none flex h-10 w-20 items-center justify-center rounded-lg border border-outline-variant font-semibold"
        style={ground ? { backgroundColor: ground, color } : { backgroundColor: color }}
      >
        {ground && "Aa"}
      </span>
      <code className="font-mono text-xs text-on-surface-variant">{color}</code>
      {/* A see-through colour has no contrast of its own: it depends on what lies behind. */}
      {ground && color.length === 7 && ground.length === 7 && (
        <span className="text-xs text-on-surface-variant" data-contrast="">
          {contrast(color, ground).toFixed(1)}:1
        </span>
      )}
    </div>
  );
}

/** A shadow, on the page colour of its theme; its value is there for a screen reader. */
function ShadowSample({ token, values }: { token: Token; values: Map<string, string> }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="forced-color-adjust-none flex h-20 w-28 items-center justify-center overflow-hidden rounded-lg"
        style={{ backgroundColor: values.get("--color-surface") }}
      >
        <span
          className="h-10 w-16 rounded-lg"
          style={{ backgroundColor: values.get("--color-surface-container-lowest"), boxShadow: values.get(token.name) }}
        />
      </span>
      <span className="sr-only">{values.get(token.name)}</span>
    </>
  );
}

/** A typeface, a text style, a distance, a width or a corner: the same in both themes. */
function sizeSample(token: Token, section: TokenSection["name"], value: string): ReactNode {
  if (token.name.startsWith("--text-")) {
    return (
      <span
        className="whitespace-nowrap"
        style={{
          fontFamily: `var(--font-${token.name.slice(7)})`,
          fontSize: value,
          lineHeight: token.parts["line-height"],
          fontWeight: token.parts["font-weight"],
        }}
      >
        Justus Liebig
      </span>
    );
  }
  if (token.name.startsWith("--font-")) return <span style={{ fontFamily: value }}>Justus Liebig 0123</span>;
  if (section === "Radius") {
    return (
      <span
        aria-hidden="true"
        className="forced-color-adjust-none block h-12 w-20 border-2 border-primary bg-primary/10"
        style={{ borderRadius: value }}
      />
    );
  }
  // A page width is drawn at a tenth, next to each other they still compare.
  const width = section === "Widths" ? `calc(${value} / 10)` : value;
  return <span aria-hidden="true" className="forced-color-adjust-none block h-4 rounded-sm bg-primary" style={{ width }} />;
}

function Use({ token }: { token: Token }) {
  return (
    <div className="flex flex-col items-start gap-1">
      {token.use.map((text) => (
        <code key={text} className="whitespace-nowrap font-mono text-sm text-on-surface">
          {text}
        </code>
      ))}
    </div>
  );
}

/** The value as the browser resolves it; a text style's typeface on a line of its own. */
function Value({ token, value }: { token: Token; value: string }) {
  const { "font-family": typeface, ...rest } = token.parts;
  const size = [value, ...Object.values(rest)].join(" / ");
  return (
    <div className="flex flex-col gap-1 font-mono text-xs text-on-surface-variant">
      {/* A list of typefaces may wrap, a size may not. */}
      <code className={cn("font-mono", !token.name.startsWith("--font-") && "whitespace-nowrap")}>{size}</code>
      {typeface && <code className="font-mono">{typeface}</code>}
    </div>
  );
}

function GroupTable({ section, group, values }: { section: TokenSection["name"]; group: TokenGroup; values: Values }) {
  const themed = section === "Colours" || section === "Elevation";
  const Sample = section === "Elevation" ? ShadowSample : ColorSample;
  return (
    <Table variant="grid" aria-label={group.name}>
      <TableHeader>
        <TableRow>
          {themed ? THEMES.map(({ theme, label }) => <TableHead key={theme}>{label}</TableHead>) : <TableHead>Sample</TableHead>}
          <TableHead>Use</TableHead>
          <TableHead>For</TableHead>
          {!themed && <TableHead>Value</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {group.tokens.map((token) => (
          <TableRow key={token.name} data-token={token.name}>
            {themed ? (
              THEMES.map(({ theme }) => (
                <TableCell key={theme}>
                  <Sample token={token} values={values[theme]} />
                </TableCell>
              ))
            ) : (
              <TableCell>{sizeSample(token, section, values.light.get(token.name)!)}</TableCell>
            )}
            <TableCell>
              <Use token={token} />
            </TableCell>
            <TableCell className="min-w-56">
              <Sentence text={token.purpose} />
            </TableCell>
            {!themed && (
              <TableCell>
                <Value token={token} value={values.light.get(token.name)!} />
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Every token of a stylesheet written like src/tokens.css, by section and group, with light and dark samples. */
export function TokenReference({ css }: { css: string }) {
  const { sections, values } = useMemo(() => {
    const { sections } = parseTokens(css);
    const tokens = sections.flatMap((section) => section.groups.flatMap((group) => group.tokens));
    return {
      sections,
      values: { light: resolveTokens(css, tokens, "light"), dark: resolveTokens(css, tokens, "dark") } satisfies Values,
    };
  }, [css]);
  return (
    // A surface of its own: the docs page stays light, the tables follow the toolbar's theme.
    <div className="rounded-[var(--ui-radius-box)] bg-surface p-gutter text-on-surface">
      <Stack gap="lg">
        {sections.map((section) => (
          <section key={section.name} aria-labelledby={`tokens-${section.name}`}>
            <Stack gap="md">
              <h2 id={`tokens-${section.name}`} className="m-0 font-headline-md text-headline-md text-on-surface">
                {section.name}
              </h2>
              {section.groups.map((group) => (
                <Stack key={group.name} gap="sm">
                  {group.name !== section.name && (
                    <h3 className="m-0 text-base font-semibold text-on-surface">{group.name}</h3>
                  )}
                  {group.intro && (
                    <p className="m-0 text-sm text-on-surface-variant">
                      <Sentence text={group.intro} />
                    </p>
                  )}
                  <GroupTable section={section.name} group={group} values={values} />
                </Stack>
              ))}
            </Stack>
          </section>
        ))}
      </Stack>
    </div>
  );
}
