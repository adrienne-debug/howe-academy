/*
 * test_fixtures/math_lead_out.js — MATHLEAD (a math page shows in the first week of a stage: the Lines and functions and
 * Before algebra pages of a 7th–8th grade library notebook read a stage's opening cards when the page would not print at
 * all, and Lines and functions gets MATHFILL's fill, 2026-12-28) taken out of notebooks.js. One cut: the marked block.
 * index.html has nothing of it. A tree without MATHLEAD is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/math_lead_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // MATHLEAD_START", E = "  // MATHLEAD_END\n";
function nb(s) {
  s = require("./lead56_out.js").nb(s);   // 🧩 LEAD56 (2026-12-28) stands behind this block's kind reader by name (mlKind): taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("math_lead_out: MATHLEAD is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
