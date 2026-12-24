/*
 * test_fixtures/same_card_out.js — SAMECARD (one card, one home: a card a child already has in one unit is not handed out again
 * by another unit that teaches the same thing, and it counts in both; Andrew 2026-12-24) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. The change is the one block, put back to nothing: everything from its START
 * line through its END line. A tree without SAMECARD_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/same_card_out.js").out(indexSrc)
 */
"use strict";
const A = "// SAMECARD_START", B = "// SAMECARD_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("same_card_out: the SAMECARD block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24s" };
