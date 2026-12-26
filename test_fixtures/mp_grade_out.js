/*
 * test_fixtures/mp_grade_out.js — MPGRADE (🎲 the Math play page of a 3rd grade and older library notebook leaves out
 * the asks made for little children, 2026-12-26) taken out of notebooks.js, for a test that checks that page as it was (the
 * look back reaching all the way down). MPGRADE is one block and nothing else — it wraps the library's week of asks —
 * so taking it out is cutting the block. A tree without it is returned as it is.
 *   require("./test_fixtures/mp_grade_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const a = s.indexOf("  // MPGRADE_START"), E = "  // MPGRADE_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // MPGRADE_START", a + 1) >= 0) throw new Error("mp_grade_out: the MPGRADE block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
