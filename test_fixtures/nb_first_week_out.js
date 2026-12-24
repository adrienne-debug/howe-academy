/*
 * test_fixtures/nb_first_week_out.js — NBFIRSTWEEK (🧭 the Notebook tab says what is still missing before a child's first week,
 * 2026-12-24) taken out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through
 * control_chain.js). Index only: the one NBFIRSTWEEK block (it wraps the Customize card's set-up row after NBWAITNOTE). A tree
 * without it is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/nb_first_week_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBFIRSTWEEK_START", B = "// NBFIRSTWEEK_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("nb_first_week_out: the NBFIRSTWEEK block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24p" };
