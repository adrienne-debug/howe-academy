/*
 * test_fixtures/lib56_rule_out.js — LIB56RULE (🌱 the 📚 5th–6th grade notebook's Memory & Civics, Money & Life Skills and All
 * About Me pages follow the units that are on, 2026-12-25) taken out of notebooks.js, for the older notebook tests that build a
 * 5th–6th library notebook with no unit on and check the pages it printed then, and for tests that pin the names it wraps or
 * asks for (lurBuild, nbWaiting, l34Plan, L34_CUR). One cut: the marked block. index.html has nothing of it. A tree without
 * LIB56RULE is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/lib56_rule_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LIB56RULE_START", E = "  // LIB56RULE_END\n";
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./lib56_math_out.js").nb(s);   // 🧮 LIB56MATH (2026-12-25) sits right under this block, wraps lurBuild after it and asks LIB34MATH by name: taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("lib56_rule_out: LIB56RULE is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
