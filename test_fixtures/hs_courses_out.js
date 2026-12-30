/*
 * test_fixtures/hs_courses_out.js — HSCOURSES (🎓 high school classes a mom picks in any order: the class list, its picker on the
 * Customize card, and 9th to 12th grade on the grade picker; 2026-12-29) taken out of this tree, for the tests that pin the
 * tree as it was before it, the names this block touches (nbSetupRowHtml, NB_LEVEL_CHOICES, gruEnroll) and "nothing outside
 * the block names it". One cut: the marked block.
 * A tree without HSCOURSES_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/hs_courses_out.js").out(indexSrc)
 */
"use strict";
const A = "// HSCOURSES_START", B = "// HSCOURSES_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("hs_courses_out: the HSCOURSES block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2027-01-02q" };
