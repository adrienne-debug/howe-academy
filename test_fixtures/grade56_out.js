/*
 * test_fixtures/grade56_out.js — GRADE56 (🌱 the start button, the weekly feed and the grade starts table serve 5th and 6th
 * graders; 2026-12-25) taken out of this tree, for the tests that pin the button as it was (offered through 4th grade) and the
 * names this block changes (GST_AT, GST_GRADES, GRU_GRADES, a unit's gradeStart and unit path step). One cut: the marked block.
 * A tree without GRADE56_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/grade56_out.js").out(indexSrc)
 */
"use strict";
const A = "// GRADE56_START", B = "// GRADE56_END\n";
function out(s) {
  s = require("./grade78_out.js").out(s);   // 🌱 GRADE78 (2026-12-28) sits right under this block and adds to the same tables: taken out first
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("grade56_out: the GRADE56 block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-27z" };
