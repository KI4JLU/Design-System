import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/table";
import deprecations from "../../eslint-plugin/deprecations.json";
import { Sentence } from "./markdown-sentence";

type Note = { since: string; replacement: string; removal: string };

/** Every deprecated export and prop, from the list the lint rule reads. Soonest removal first. */
export function DeprecatedApis() {
  const rows: [string, Note][] = [
    ...Object.entries(deprecations.exports as Record<string, Note>).map(([name, note]) => [`${name}`, note] as [string, Note]),
    ...Object.entries(deprecations.props as Record<string, Record<string, Note>>).flatMap(([component, props]) =>
      Object.entries(props).map(([prop, note]) => [`<${component} ${prop}>`, note] as [string, Note]),
    ),
  ];
  const version = (v: string) => v.split(".").map((part) => part.padStart(6, "0")).join(".");
  rows.sort(([a, x], [b, y]) => version(x.removal).localeCompare(version(y.removal)) || a.localeCompare(b));
  if (rows.length === 0) return <p>Nothing is deprecated.</p>;
  return (
    <div className="rounded-[var(--ui-radius-box)] bg-surface p-gutter text-on-surface">
      <Table variant="grid" aria-label="Deprecated APIs">
        <TableHeader>
          <TableRow>
            <TableHead>API</TableHead>
            <TableHead>Instead</TableHead>
            <TableHead className="whitespace-nowrap">Deprecated</TableHead>
            <TableHead className="whitespace-nowrap">Removed in</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([name, note]) => (
            <TableRow key={name}>
              <TableCell>
                <code className="whitespace-nowrap font-mono text-sm">{name}</code>
              </TableCell>
              <TableCell>
                <Sentence text={note.replacement} />
              </TableCell>
              <TableCell className="whitespace-nowrap">{note.since}</TableCell>
              <TableCell className="whitespace-nowrap font-semibold">{note.removal}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
