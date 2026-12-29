/*
 * test_fixtures/hs_notebook_out.js — the 🎓 high school notebook (notebooks.js NB_HIGHSCHOOL: the notebook for 9th to 12th
 * grade whose pages come from the classes picked for a teen, the My classes page, the class named on its pages, pages a day and
 * the ladders' top level for 9th grade up; index.html HSNOTEBOOK: the set-up button and the classes handed to the builder;
 * 2026-12-29) taken out of this tree, for the tests that pin the tree as it was before it and the names it wraps (nbLibGen,
 * generate, lbWeekPage, lbGuidePage, nbTag, nbWaiting, ptPlan, PT_REF, LADDER_GRADE_LEVEL, NB_TYPES; haNbContext, nbSetupPlan).
 * One cut in each file: the marked block. A tree without it is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/hs_notebook_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, what) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("hs_notebook_out: the " + what + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) { return cut(s, "// HSNOTEBOOK_START", "// HSNOTEBOOK_END\n", "HSNOTEBOOK"); }
function nb(s) { return cut(s, "  // NB_HIGHSCHOOL_START", "  // NB_HIGHSCHOOL_END\n", "NB_HIGHSCHOOL"); }
module.exports = { out, nb, controlChain: "2027-01-02s" };
