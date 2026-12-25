/*
 * test_fixtures/one_tap_out.js — ONETAP (the 🌱 start button is one tap again: no unit waits for a second tap; 2026-12-24) taken
 * out of this tree, for the tests that pin the two taps as they were. One cut: the marked block. A tree without ONETAP_START is
 * returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/one_tap_out.js").out(indexSrc)
 */
"use strict";
const A = "// ONETAP_START", B = "// ONETAP_END\n";
function out(s) {
  s = require("./grade56_out.js").out(s);   // 🌱 GRADE56 (2026-12-25) sits right under this block and adds to the tables above it: taken out first
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("one_tap_out: the ONETAP block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-26b" };
