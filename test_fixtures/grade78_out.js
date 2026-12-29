/*
 * test_fixtures/grade78_out.js — GRADE78 (🌱 the start button, the weekly feed and the grade starts table serve 7th and 8th
 * graders, and the tap turns on the Planning path for them; 2026-12-28) taken out of this tree, for the tests that pin the
 * button as it was (offered through 6th grade), the names this block changes (GST_AT, GST_GRADES, GRU_GRADES, a unit's
 * gradeStart, gruGo, gruRowHtml) and the Planning path's "nothing outside the block names it". One cut: the marked block.
 * A tree without GRADE78_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/grade78_out.js").out(indexSrc)
 */
"use strict";
const A = "// GRADE78_START", B = "// GRADE78_END\n";
function out(s) {
  s = require("./us_start_out.js").out(s);   // 🇺🇸 USSTART (2026-12-28) sits right under this block and adds to the same table and the same button
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("grade78_out: the GRADE78 block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2027-01-02a" };
