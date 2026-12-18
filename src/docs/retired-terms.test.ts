import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findRetiredTerms, formatHits, RETIRED_TERMS_FILE, type RetiredTerm } from "./retired-terms";

describe("retired terms", () => {
  it("every term has a pattern and a reason", () => {
    const terms = JSON.parse(readFileSync(RETIRED_TERMS_FILE, "utf8")) as RetiredTerm[];
    for (const t of terms) {
      expect(t.term, JSON.stringify(t)).toBeTruthy();
      expect(() => new RegExp(t.pattern, "i")).not.toThrow();
      expect(t.reason, t.term).toBeTruthy();
    }
  });

  it(`appear nowhere in the repo but ${RETIRED_TERMS_FILE} and the changelog archive`, () => {
    const hits = findRetiredTerms();
    expect(hits, `Retired terms (reasons in ${RETIRED_TERMS_FILE}):\n${formatHits(hits)}`).toEqual([]);
  });
});
