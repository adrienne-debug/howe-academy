/*
 * test_fixtures/lib56_math_out.js — LIB56MATH (🧮 "Today's math" on the 📚 5th–6th grade notebook's daily page, and the 5th–6th
 * math decks and the short-answer rule added to LIB34MATH's list, 2026-12-25) taken out of notebooks.js, for the older notebook
 * tests that pin the names it wraps or asks for (lurBuild, lbDailyPage, ltmPool, LTM_DECKS, LTM_CUR). One cut: the marked block.
 * index.html has nothing of it. A tree without LIB56MATH is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/lib56_math_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LIB56MATH_START", E = "  // LIB56MATH_END\n";
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./lib78_out.js").nb(s);       // 🌱 LIB78 (2026-12-28) sits right under this block and uses its picking: taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("lib56_math_out: LIB56MATH is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
