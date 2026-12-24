/*
 * test_fixtures/lib34_rule_out.js — LIB34RULE (🌱 the 📚 3rd–4th grade notebook's Memory & Civics, Money & Life Skills and All
 * About Me pages follow the units that are on, 2026-12-24) taken out of notebooks.js, for the older notebook tests that build a
 * 3rd–4th library notebook with no unit on and check the pages it printed then, and for tests that pin the names it wraps
 * (lurBuild, nbWaiting). One cut: the marked block. index.html has nothing of it. A tree without LIB34RULE is returned as it is;
 * a block not found exactly once throws.
 *   require("./test_fixtures/lib34_rule_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LIB34RULE_START", E = "  // LIB34RULE_END\n";
function nb(s) {
  s = require("./lib34_math_out.js").nb(s);   // 🧮 LIB34MATH (2026-12-24) wraps lurBuild after this block: taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("lib34_rule_out: LIB34RULE is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
