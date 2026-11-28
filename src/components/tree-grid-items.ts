import { TreeGrid as TreeGridPrimitive } from "../vendor/base-ui/tree-grid";

/**
 * Builds a `TreeGrid` item collection with accessors: ids, labels, children,
 * and which items can be selected (`isSelectionDisabled`, e.g. for sub-rows
 * that only show status). Create static collections at module scope and
 * memoize dynamic ones by their data.
 */
export const createTreeGridItems = TreeGridPrimitive.createItems;

export type { CreateTreeGridItemsOptions } from "../vendor/base-ui/tree-grid";
