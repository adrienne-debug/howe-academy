/*
 * test_fixtures/cut_sheet_out.js — CUTSHEET (a paper doll keeps its blank back in a print of some of the days, 2026-12-25) taken
 * out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js).
 * Index only: the one guarded line inside 🖨 Print days. A tree without it is returned as it is; a line found more than once throws.
 *   require("./test_fixtures/cut_sheet_out.js").out(indexSrc)
 */
"use strict";
const A = '    if(typeof lib.cutSheets==="function") f.html=lib.cutSheets(f.html);   // ✂️ CUTSHEET (2026-12-25): with some pages left out, a paper doll still prints on a front with its blank page behind it\n';
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  if (s.indexOf(A, a + 1) >= 0) throw new Error("cut_sheet_out: the CUTSHEET line is not found once");
  s = s.slice(0, a) + s.slice(a + A.length);
  if (/cutSheets|CUTSHEET/.test(s)) throw new Error("cut_sheet_out: something of CUTSHEET is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-28u" };
