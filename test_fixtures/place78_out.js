/*
 * test_fixtures/place78_out.js — PLACE78 (the placement checks reach inside the 7th and 8th grade stages, so a stronger child
 * starts further along; 2026-12-28) taken out of this tree, for the tests that pin the placement checks as they were (lines
 * that stop at 6th grade work) and for "nothing outside the block names it". One cut: the marked block, which sits right after
 * PLACECHECK. place_check_out.js takes this out first, since the block is nothing without the checks.
 * A tree without PLACE78_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/place78_out.js").out(indexSrc)
 */
"use strict";
const A = "// PLACE78_START", B = "// PLACE78_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("place78_out: the PLACE78 block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2027-01-02p" };
