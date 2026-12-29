/*
 * test_fixtures/us_start_out.js — USSTART (🇺🇸 United States history starts from the 🌱 start button and Set up school for a
 * 7th or 8th grader; 2026-12-28) taken out of this tree, for the tests that pin the button as it was (the United States unit
 * left to Mom). One cut: the marked block. A tree without USSTART_START is returned as it is; a block not found exactly once
 * throws.
 *   require("./test_fixtures/us_start_out.js").out(indexSrc)
 */
"use strict";
const A = "// USSTART_START", B = "// USSTART_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("us_start_out: the USSTART block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2027-01-02b" };
