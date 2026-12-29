/*
 * test_fixtures/lead56_out.js — LEAD56 (the Before algebra page shows in a 5th or 6th grader's first week of a stage: the
 * page of a 5th–6th grade library notebook reads a stage's opening cards when it would not print at all, 2026-12-28) taken
 * out of notebooks.js. One cut: the marked block. index.html has nothing of it. A tree without LEAD56 is returned as it
 * is; a block not found exactly once throws.
 *   require("./test_fixtures/lead56_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LEAD56_START", E = "  // LEAD56_END\n";
function nb(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("lead56_out: LEAD56 is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
