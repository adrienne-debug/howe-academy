/*
 * test_fixtures/lib34_math_out.js — LIB34MATH (🧮 "Today's math" on the 📚 3rd–4th grade notebook's daily page, three questions
 * from the child's own math drill cards, 2026-12-24) taken out of notebooks.js, for the older notebook tests that pin the names
 * it wraps (lurBuild, lbDailyPage, lbGuidePage). One cut: the marked block. index.html has nothing of it. A tree without
 * LIB34MATH is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/lib34_math_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LIB34MATH_START", E = "  // LIB34MATH_END\n";
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./lib56_rule_out.js").nb(s);   // 🌱 LIB56RULE (2026-12-25) sits right under this block, wraps lurBuild after it and asks LIB34RULE's plan by name: taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("lib34_math_out: LIB34MATH is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };
