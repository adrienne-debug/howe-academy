/*
 * test_fixtures/nb_on_week_out.js — NBONWEEK (📓 the ✨ notebook set-up tap also puts the Morning Notebook on the child's week,
 * 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through
 * control_chain.js). Index only: the one NBONWEEK block (it sits right after PLAINWEEK and wraps nbSetupGo and the Customize
 * card's set-up row). A tree without it is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/nb_on_week_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBONWEEK_START", B = "// NBONWEEK_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("nb_on_week_out: the NBONWEEK block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-28a" };
