/*
 * test_fixtures/science_starters_out.js — SCISTART (🌱 Science Starters, 2026-12-23) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. The feature is one marked block in index.html that shares no line with any
 * other feature, so taking it out is cutting the block. A tree without SCISTART_START is returned as it is; a block that is
 * not found exactly once throws.
 *   require("./test_fixtures/science_starters_out.js").out(indexSrc)
 */
"use strict";
const A = "// SCISTART_START", B = "// SCISTART_END\n";
function out(s) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("science_starters_out: the SCISTART block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-23s" };
