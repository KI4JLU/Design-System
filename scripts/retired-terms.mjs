// Fails when a retired term (src/docs/retired-terms.json) appears in the repo.
// The unit test does the same; this runs without `npm ci`, so CI can check
// pull requests that touch only docs, which skip the main workflow.
//
//   node scripts/retired-terms.mjs
import { findRetiredTerms, formatHits, RETIRED_TERMS_FILE } from "../src/docs/retired-terms.ts";

const hits = findRetiredTerms();
if (hits.length > 0) {
  console.error(`Retired terms (reasons in ${RETIRED_TERMS_FILE}):\n${formatHits(hits)}`);
  process.exit(1);
}
