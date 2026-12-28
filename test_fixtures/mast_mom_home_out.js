/*
 * test_fixtures/mast_mom_home_out.js — MASTMOMHOME (with the Mom switch on, the Mastery tab is always the Mom's Day page,
 * 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * The change is the one block, put back to nothing (its START line through its END line). A tree without MASTMOMHOME_START is
 * returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/mast_mom_home_out.js").out(indexSrc)
 */
"use strict";
const A = "// MASTMOMHOME_START", B = "// MASTMOMHOME_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("mast_mom_home_out: the MASTMOMHOME block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-28w" };
