/*
 * test_fixtures/grade_units_out.js — GRADEUNITS (one tap starts the right units for a new 1st or 2nd grader, 2026-12-23) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself. The change is the one block, put back to nothing:
 * everything from its START line through its END line. A tree without GRADEUNITS_START is returned as it is; a block not found
 * exactly once throws.
 *   require("./test_fixtures/grade_units_out.js").out(indexSrc)
 */
"use strict";
const A = "// GRADEUNITS_START", B = "// GRADEUNITS_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("grade_units_out: the GRADEUNITS block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-23" };
