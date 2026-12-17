import type { FC } from "react";
import type {
  SectionedGridSectionBase,
  SectionedGridSectionEmpty,
  SectionedGridSectionGrid,
  SectionedGridSectionPanel,
} from "../templates/sectioned-grid-layout";

/*
 * Storybook reads types only where a component takes them as its props. These
 * components render nothing; each carries one type, so that `FieldsTable` can
 * list its fields from the source.
 */

export const SectionHeader: FC<SectionedGridSectionBase> = () => <></>;
export const SectionGrid: FC<SectionedGridSectionGrid> = () => <></>;
export const SectionEmpty: FC<SectionedGridSectionEmpty> = () => <></>;
export const SectionPanel: FC<SectionedGridSectionPanel> = () => <></>;
