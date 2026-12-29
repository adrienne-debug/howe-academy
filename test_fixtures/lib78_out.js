/*
 * test_fixtures/lib78_out.js — LIB78 (🌱 the 📚 7th–8th grade notebook follows the child's units: the three built-in pages wait
 * for their units, "Today's math" on the daily page with the 7th–8th math decks, and the pages-a-day row for the band,
 * 2026-12-28) taken out of notebooks.js, for the older notebook tests that pin the names it wraps or adds to (lurBuild,
 * nbWaiting, lbDailyPage, ltmPool, LTM_DECKS, PT_BAND) and the 7th–8th notebook as it was. One cut: the marked block.
 * index.html has nothing of it. A tree without LIB78 is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/lib78_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LIB78_START", E = "  // LIB78_END\n";
function nb(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("lib78_out: LIB78 is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
