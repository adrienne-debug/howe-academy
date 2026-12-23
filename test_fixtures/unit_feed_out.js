/*
 * test_fixtures/unit_feed_out.js — UNITFEED (one new unit a week, started by itself, 2026-12-23) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself. The change is the one block, put back to nothing: everything from
 * its START line through its END line. A tree without UNITFEED_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/unit_feed_out.js").out(indexSrc)
 */
"use strict";
const A = "// UNITFEED_START", B = "// UNITFEED_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("unit_feed_out: the UNITFEED block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24c" };
