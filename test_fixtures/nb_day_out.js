/*
 * test_fixtures/nb_day_out.js — NBDAYWORK (☀️ the day's practice on the daily page of the 📚 library notebooks, 2026-12-15) taken out of
 * notebooks.js, for the older tests that check what a library notebook printed before it (the separate Daily skills pages, the
 * weekly Number thinking and Thinking puzzles pages). NBDAYWORK is one block and nothing else — it wraps the library's builder — so
 * taking it out is cutting the block. A tree without it is returned as it is.
 *   require("./test_fixtures/nb_day_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const a = s.indexOf("  // NBDAYWORK_START"), E = "  // NBDAYWORK_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // NBDAYWORK_START", a + 1) >= 0) throw new Error("nb_day_out: the NBDAYWORK block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
