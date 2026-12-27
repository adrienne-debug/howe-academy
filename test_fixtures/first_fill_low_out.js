/*
 * test_fixtures/first_fill_low_out.js — FIRSTFILL part 2 (the thin first-week unit pages of a 1st–4th grade library notebook
 * get more to do with the same cards: Grammar, Shape Parts / Lines and Angles, Fractions and Decimals, Measure and Graphs,
 * Maps and My State, Telling Time, Sight Words; 2026-12-27) taken out of notebooks.js, for a test that needs FIRSTFILL as
 * part 1 built it, or those pages as their builders wrote them. One cut: from the part 2 mark to the block's end mark (the
 * end mark stays). index.html has nothing of it. A tree without part 2 is returned as it is; a mark found twice throws.
 *   require("./test_fixtures/first_fill_low_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // ── FIRSTFILL part 2", E = "  // FIRSTFILL_END\n";
function nb(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("first_fill_low_out: FIRSTFILL part 2 is not one marked piece");
  return s.slice(0, a) + s.slice(b);
}
module.exports = { nb };
