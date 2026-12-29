/*
 * test_fixtures/course_record_out.js — COURSEREC (🎓 Class record: each teen's classes with hours, credit and grade, and a list
 * Mom can print, in Mom's Day ▸ School; 2026-12-29) taken out of this tree, for the tests that pin the tree as it was before
 * it, the names this block wraps (mpSchoolRow, renderMPSchool) and "nothing outside the class list's block names it" (this
 * block reads hscTeen / hscAll / hscOf). One cut: the marked block.
 * A tree without COURSEREC_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/course_record_out.js").out(indexSrc)
 */
"use strict";
const A = "// COURSEREC_START", B = "// COURSEREC_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("course_record_out: the COURSEREC block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2027-01-02r" };
