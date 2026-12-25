/*
 * test_fixtures/science_34_out.js — SCI34 (🔬 3rd and 4th grade science on top of Science Starters, and the 2nd grade Land &
 * water stage, 2026-12-24) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The feature
 * is one marked block in index.html, inside SCISTART, that shares no line with any other feature, so taking it out is cutting
 * the block. A tree without SCI34_START is returned as it is; a block that is not found exactly once throws.
 *   require("./test_fixtures/science_34_out.js").out(indexSrc)
 */
"use strict";
const A = "// SCI34_START", B = "// SCI34_END\n";
function out(s) {
  s = require("./science_56_out.js").out(s);   // SCI56 (2026-12-25) wraps the record this block builds: it comes out first
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("science_34_out: the SCI34 block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24s" };
