import type { ElementType } from "react";
import { expect } from "storybook/test";
import { shownSlots, templateSlots } from "../../docs/template-slots";

/**
 * The check behind every template's `Anatomy` story: each slot the template has
 * is on the page with its name. A slot added to the template and not to its
 * anatomy fails here. `elsewhere`: slots this arrangement cannot show, with the
 * reason.
 */
export const showsEverySlot =
  (template: ElementType, elsewhere: Record<string, string> = {}) =>
  async () => {
    const slots = templateSlots(template).map((slot) => slot.name);
    await expect(slots.length).toBeGreaterThan(0);
    const shown = shownSlots(document);
    await expect(slots.filter((name) => !shown.has(name))).toEqual(Object.keys(elsewhere));
  };
