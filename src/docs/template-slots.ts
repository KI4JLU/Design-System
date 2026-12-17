import { cloneElement, createContext, createElement, Fragment, isValidElement, useContext, type ElementType, type ReactElement, type ReactNode } from "react";
import { summarize } from "./catalog";

/*
 * What a template's slots are, read from the template itself: Storybook attaches
 * react-docgen's result to every component (`__docgenInfo`). Neither a page nor
 * a story lists a slot by hand; a slot added to a template's props shows up in
 * its table and its anatomy.
 *
 * A prop is a slot when its type is `React.ReactNode` (or an array of them), or
 * when its comment carries `@slot`: content inside a structure of its own, such
 * as `sections` or `rightPanel`. A prop marked `@deprecated` is left out.
 */

interface DocgenProp {
  required?: boolean;
  tsType?: { name: string; raw?: string };
  description?: string;
  defaultValue?: { value: string };
}

export interface TemplateProp {
  name: string;
  required: boolean;
  type: string;
  /** The first sentence of its comment, as Markdown. */
  purpose: string;
  defaultValue?: string;
  /** For a slot: `node` takes content directly, `structured` takes data that holds content. */
  slot?: "node" | "structured";
}

const NODE_TYPE = /^(React\.)?ReactNode(\[\])?$/;

export function templateProps(template: ElementType): TemplateProp[] {
  const docgen = (template as unknown as { __docgenInfo?: { props?: Record<string, DocgenProp> } }).__docgenInfo;
  return Object.entries(docgen?.props ?? {})
    // `never` locks a field out of one shape of a union: it takes nothing.
    .filter(([, prop]) => prop.tsType?.name !== "never" && !/@deprecated\b/.test(prop.description ?? ""))
    .map(([name, prop]) => {
      const type = (prop.tsType?.raw ?? prop.tsType?.name ?? "").replace(/\s+/g, " ");
      const description = prop.description ?? "";
      return {
        name,
        required: prop.required ?? false,
        type,
        purpose: summarize(description.split(/^\s*@\w+/m)[0]),
        defaultValue: prop.defaultValue?.value,
        slot: NODE_TYPE.test(type) ? "node" : /@slot\b/.test(description) ? "structured" : undefined,
      };
    });
}

export const templateSlots = (template: ElementType): TemplateProp[] =>
  templateProps(template).filter((prop) => prop.slot);

/** The attribute that says which slot an element came in through. */
export const SLOT_ATTRIBUTE = "data-template-slot";

/** Stands behind a slot's content, where `SLOT_ATTRIBUTE` stands before it. */
export const SLOT_END_ATTRIBUTE = "data-template-slot-end";

/**
 * A slot's content between two marks. Hidden, it adds nothing to the page. The
 * content keeps its place among its siblings either way, so React keeps its
 * state (typed text, an open menu) when the marks come and go. The marks are
 * `<template>`: no box, and allowed inside a table or a list.
 */
function SlotContent({ name, shown, children }: { name: string; shown: boolean; children?: ReactNode }) {
  return createElement(
    Fragment,
    null,
    shown ? createElement("template", { [SLOT_ATTRIBUTE]: name }) : null,
    children,
    shown ? createElement("template", { [SLOT_END_ATTRIBUTE]: name }) : null,
  );
}

type Mark = (content: ReactNode, name: string, key?: string | null) => ReactNode;

/** Content that renders nothing: a template may count it as „no cell", so it gets no mark. */
const isEmpty = (content: unknown) =>
  content === undefined || content === null || typeof content === "boolean" || content === "";

function markCells(cells: ReactNode[], name: string, mark: Mark): ReactNode[] {
  return cells.map((cell, index) => {
    if (isEmpty(cell)) return cell;
    if (Array.isArray(cell)) return markCells(cell, name, mark);
    return mark(cell, name, (isValidElement(cell) && cell.key) || String(index));
  });
}

function markStructure(value: unknown, path: string, mark: Mark): unknown {
  if (isValidElement(value)) return mark(value, path, value.key);
  if (Array.isArray(value)) return value.map((entry) => markStructure(entry, path, mark));
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, markStructure(entry, `${path}.${key}`, mark)]));
  }
  return value;
}

/**
 * A template's args with the content of every slot in a `SlotContent`. Args that
 * fill no slot stay as they are. Call it for hidden marks too: content that is
 * wrapped only while they show would lose its state at the switch.
 */
export function markSlots(template: ElementType, args: Record<string, unknown>, shown: boolean): Record<string, unknown> {
  const mark: Mark = (content, name, key) =>
    // Text stays text while the marks are hidden: a template may render words
    // differently from an element, and text has no state to lose.
    !shown && (typeof content === "string" || typeof content === "number")
      ? content
      : createElement(SlotContent, { key: key ?? undefined, name, shown }, content);
  const marked = { ...args };
  for (const { name, slot } of templateSlots(template)) {
    const content = args[name];
    if (isEmpty(content)) continue;
    if (slot === "structured") marked[name] = markStructure(content, name, mark);
    else if (Array.isArray(content)) marked[name] = markCells(content, name, mark);
    else marked[name] = mark(content as ReactNode, name);
  }
  return marked;
}

/** Which template's slots the story shows, and whether their marks are to be seen. */
export const StorySlots = createContext<{ template: ElementType; shown: boolean } | null>(null);

type NamedType = { displayName?: string; name?: string; render?: { displayName?: string; name?: string }; __docgenInfo?: { displayName?: string } };

const markedTypes = new WeakMap<object, ElementType>();

/**
 * The same component, with the slots in its props marked. Under the same name:
 * Storybook writes „Show code" from a story's elements, and must not name ours.
 */
function markedType(type: Exclude<ElementType, string>): ElementType {
  const known = markedTypes.get(type);
  if (known) return known;
  function Marked(props: Record<string, unknown>) {
    const slots = useContext(StorySlots);
    return createElement(type as ElementType, slots ? markSlots(slots.template, props, slots.shown) : props);
  }
  const { displayName, __docgenInfo, render, name } = type as NamedType;
  Marked.displayName = displayName ?? __docgenInfo?.displayName ?? render?.displayName ?? render?.name ?? name;
  markedTypes.set(type, Marked);
  return Marked;
}

/**
 * What a story renders, with the component that takes the story's slots (the
 * template, or the story's own wrapper around it) in its marking form. The
 * story's elements stay as written; only their rendering has marks.
 */
export function markStory(node: ReactNode, template: ElementType, args: Record<string, unknown>): ReactNode {
  const slots = templateSlots(template).filter(({ name }) => !isEmpty(args[name]));
  const visit = (child: ReactNode): ReactNode => {
    if (!isValidElement<Record<string, unknown>>(child)) return child;
    if (typeof child.type !== "string") {
      if (!slots.some(({ name }) => child.props[name] === args[name])) return child;
      return createElement(markedType(child.type), { ...child.props, key: child.key ?? undefined } as object);
    }
    const children = child.props.children as ReactNode;
    if (Array.isArray(children)) return cloneElement(child as ReactElement, undefined, ...children.map(visit));
    return isValidElement(children) ? cloneElement(child as ReactElement, undefined, visit(children)) : child;
  };
  return visit(node);
}

/** Slot names an anatomy shows: `sections` counts when `sections.title` is there. */
export function shownSlots(root: ParentNode): Set<string> {
  const marks = [...root.querySelectorAll(`[${SLOT_ATTRIBUTE}]`)];
  return new Set(marks.map((element) => element.getAttribute(SLOT_ATTRIBUTE)!.split(".")[0]));
}


/**
 * What a mark stands for: everything up to its end mark. An anatomy's
 * placeholder carries the attribute itself, so it is the whole placeholder.
 */
export function slotRange(element: Element): Range {
  const range = document.createRange();
  range.selectNode(element);
  if (element.localName !== "template") return range;
  const name = element.getAttribute(SLOT_ATTRIBUTE);
  let end = element.nextElementSibling;
  while (end && end.getAttribute(SLOT_END_ATTRIBUTE) !== name) end = end.nextElementSibling;
  if (end) {
    range.setStartAfter(element);
    range.setEndBefore(end);
  }
  return range;
}
