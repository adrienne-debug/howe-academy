/*
 * test_fixtures/nt_grade_out.js — NTGRADE (Number thinking matches the child's grade on a shared stage, 2026-12-26) taken out of
 * a tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js).
 * Index only: the block sits inside NSLADLVL, right above its end line, and is the whole change. A tree without it is returned
 * as it is; a block found twice, or half found, throws.
 *   require("./test_fixtures/nt_grade_out.js").out(indexSrc)
 */
"use strict";
const A = "// NTGRADE_START", B = "// NTGRADE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) { if (s.indexOf("NTGRADE") >= 0) throw new Error("nt_grade_out: NTGRADE named without its block"); return s; }
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("nt_grade_out: the NTGRADE block is not found once");
  const r = s.slice(0, a) + s.slice(b + B.length);
  if (/NTGRADE|ntGrade|_ntg/.test(r)) throw new Error("nt_grade_out: NTGRADE is named outside its block");
  return r;
}
module.exports = { out, controlChain: "2026-12-26" };
