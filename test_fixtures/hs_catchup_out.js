/*
 * test_fixtures/hs_catchup_out.js — HSCATCHUP (🧭 high school catch-up checks: a short check per class and the offer of
 * catch-up cards on the class picker's "usually after" note; 2026-12-29) taken out of this tree, for the tests that pin the
 * tree as it was before it and "nothing outside the block names it" (the class picker's own test first: this block wraps two
 * of its functions by name). One cut: the marked block.
 * A tree without HSCATCHUP_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/hs_catchup_out.js").out(indexSrc)
 */
"use strict";
const A = "// HSCATCHUP_START", B = "// HSCATCHUP_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("hs_catchup_out: the HSCATCHUP block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2027-01-02r" };
