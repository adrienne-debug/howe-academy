/*
 * test_fixtures/md_no_week_out.js — MDNOWEEK (🏡 Mom's Day leaves "Week 3" out for a family with no week, 2026-12-25) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself (control_chain.js). Index only: the one MDNOWEEK
 * block right after MDBANNER_END. A tree without it is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/md_no_week_out.js").out(indexSrc)
 */
"use strict";
const A = "// MDNOWEEK_START", B = "// MDNOWEEK_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("md_no_week_out: the MDNOWEEK block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-28b" };
