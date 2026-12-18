/*
 * Which props of a template are slots. One rule for Storybook's slots table and
 * anatomy (`template-slots.ts`) and for the manifest (`manifest.ts`). No imports:
 * scripts/manifest.mjs runs it in plain Node.
 *
 * A prop is a slot when its type is `React.ReactNode` (or an array of them), or
 * when its comment carries `@slot`: content inside a structure of its own, such
 * as `sections` or `rightPanel`.
 */

const NODE_TYPE = /^(React\.)?ReactNode(\[\])?$/;

/** `node` takes content directly, `structured` takes data that holds content. */
export function slotKind(type: string, hasSlotTag: boolean): "node" | "structured" | undefined {
  if (NODE_TYPE.test(type)) return "node";
  return hasSlotTag ? "structured" : undefined;
}
