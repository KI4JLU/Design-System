import { createElement, type ComponentProps, type ElementType, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/table";
import { Sentence } from "./markdown-sentence";
import { SLOT_ATTRIBUTE, templateProps, templateSlots, type TemplateProp } from "./template-slots";

/**
 * Stands where a slot's content goes, with the slot's name on it. `block` for a
 * place that holds a page or a list, not a line.
 */
export function Slot({ name, block = false }: { name: string; block?: boolean }) {
  return (
    <span
      {...{ [SLOT_ATTRIBUTE]: name }}
      className={cn(
        "rounded-lg border border-dashed border-primary bg-primary/5 px-2 py-1 font-mono text-xs font-normal text-primary",
        block ? "flex min-h-24 w-full items-center justify-center" : "inline-flex items-center",
      )}
    >
      {name}
    </span>
  );
}

export interface AnatomyView<T extends ElementType> {
  /** Says what this arrangement is, when there is more than one. */
  caption?: string;
  /** Props that are no slot, and slots that need more than one placeholder. */
  props: Partial<ComponentProps<T>>;
  /** Slots that do not render in this arrangement. */
  omit?: string[];
}

/**
 * A template with a labelled placeholder in every slot. The slots come from the
 * template's own props; `views` adds what no placeholder can stand for (a
 * required label, a list of sections).
 */
export function TemplateAnatomy<T extends ElementType>({ template, views }: { template: T; views: AnatomyView<T>[] }) {
  const draw = ({ props, omit = [] }: AnatomyView<T>) => {
    const filled = Object.fromEntries(
      templateSlots(template)
        .filter((slot) => slot.slot === "node" && !omit.includes(slot.name))
        .map(({ name, type }) => {
          const placeholder = <Slot key={name} name={name} block={name === "children" || type.endsWith("[]")} />;
          return [name, type.endsWith("[]") ? [placeholder] : placeholder];
        }),
    );
    return createElement(template as ElementType, { ...filled, ...props });
  };
  // Alone, the template is the story's only element: one that fills its parent's height still does.
  if (views.length === 1) return draw(views[0]);
  return (
    <div className="flex flex-col">
      {views.map((view, index) => (
        <section key={index} aria-label={view.caption}>
          <p className="m-0 px-gutter pt-gutter text-sm font-semibold text-on-surface-variant">{view.caption}</p>
          {draw(view)}
        </section>
      ))}
    </div>
  );
}

function Name({ name, required }: { name: string; required: boolean }) {
  return (
    <TableCell>
      <code className="block whitespace-nowrap font-mono text-sm text-on-surface">{name}</code>
      {required && <span className="text-xs text-on-surface-variant">required</span>}
    </TableCell>
  );
}

/** A surface of its own: the docs page stays light, the tables follow the toolbar's theme. */
function Surface({ children }: { children: ReactNode }) {
  return <div className="rounded-[var(--ui-radius-box)] bg-surface p-gutter text-on-surface">{children}</div>;
}

/** The slots of a template and what goes into each, from the comments on its props. */
export function SlotsTable({ of }: { of: ElementType }) {
  return (
    <Surface>
      <Table variant="grid" aria-label="Slots">
        <TableHeader>
          <TableRow>
            <TableHead>Slot</TableHead>
            <TableHead>What goes there</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* `children` last: it is what the other slots stand around. */}
          {templateSlots(of).sort((a, b) => Number(a.name === "children") - Number(b.name === "children")).map(({ name, required, purpose }) => (
            <TableRow key={name}>
              <Name name={name} required={required} />
              <TableCell>
                <Sentence text={purpose} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Surface>
  );
}

/** Rows of props with their types. `name` is what the first column is called. */
function PropsTable({ label, name: nameColumn, props }: { label: string; name: string; props: TemplateProp[] }) {
  const defaults = props.some((prop) => prop.defaultValue);
  return (
    <Surface>
      <Table variant="grid" aria-label={label}>
        <TableHeader>
          <TableRow>
            <TableHead>{nameColumn}</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>What it does</TableHead>
            {defaults && <TableHead>Default</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map(({ name, required, type, purpose, defaultValue }) => (
            <TableRow key={name}>
              <Name name={name} required={required} />
              <TableCell>
                <code className="font-mono text-xs">{type}</code>
              </TableCell>
              <TableCell>
                <Sentence text={purpose} />
              </TableCell>
              {defaults && (
                <TableCell>{defaultValue && <code className="whitespace-nowrap font-mono text-xs">{defaultValue}</code>}</TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Surface>
  );
}

/** Everything else a template takes: labels, states, widths. */
export function OptionsTable({ of }: { of: ElementType }) {
  return <PropsTable label="Other props" name="Prop" props={templateProps(of).filter((prop) => !prop.slot)} />;
}

/** The fields of an object a template takes. `of` is its carrier, see `section-fields.tsx`. */
export function FieldsTable({ of, label }: { of: ElementType; label: string }) {
  return <PropsTable label={label} name="Field" props={templateProps(of)} />;
}
