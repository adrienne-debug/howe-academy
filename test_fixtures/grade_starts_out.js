/*
 * test_fixtures/grade_starts_out.js — GRADESTARTS (one table gives every ready-made unit its starting stage for each grade; the
 * 🌱 one-tap start and the weekly feed serve 3rd and 4th graders; 2026-12-24) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself. The change is the one block, put back to nothing: everything from its START line
 * through its END line. A tree without GRADESTARTS_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/grade_starts_out.js").out(indexSrc)
 */
"use strict";
const A = "// GRADESTARTS_START", B = "// GRADESTARTS_END\n";
function out(s) {
  s = require("./one_tap_out.js").out(s);   // 🌱 ONETAP (2026-12-24) sits right under this block and wraps gruPlanAll: taken out first
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("grade_starts_out: the GRADESTARTS block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-26a" };
