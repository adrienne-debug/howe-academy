/*
 * test_fixtures/math_fill_out.js — MATHFILL (a first-week math page is worth a 7th or 8th grader's time: the Ratios and
 * percents and Before algebra pages of a 7th–8th grade library notebook get more to do with the same cards, 2026-12-28)
 * taken out of notebooks.js, for a test that needs those pages as their builders wrote them. One cut: the marked block.
 * index.html has nothing of it. A tree without MATHFILL is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/math_fill_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // MATHFILL_START", E = "  // MATHFILL_END\n";
function nb(s) {
  s = require("./math_lead_out.js").nb(s);   // 📈 MATHLEAD (2026-12-28) uses this block's mfOn and mfWrap by name: taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("math_fill_out: MATHFILL is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
