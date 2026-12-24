/*
 * test_fixtures/lib_unit_rule_out.js — LIBUNITRULE (🌱 the 📚 1st–2nd notebook's calendar pages, All About Me and the daily Number
 * thinking question follow the units that are on, 2026-12-23) taken out of notebooks.js, for the older notebook tests that build a
 * 1st–2nd library notebook with no unit on and check the pages it printed then. Two cuts: the marked block and its one line in
 * generate(). index.html has nothing of it. A tree without LIBUNITRULE is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/lib_unit_rule_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LIBUNITRULE_START", E = "  // LIBUNITRULE_END\n";
const HOOK = "    if (typeof lurBuild === \"function\") g = lurBuild(kid, g);   // LIBUNITRULE: the 📚 1st–2nd notebook's calendar, About Me and number pages follow the units that are on\n";
function nb(s) {
  s = require("./lib34_rule_out.js").nb(s);   // 🌱 LIB34RULE (2026-12-24) wraps lurBuild and nbWaiting from its own block: taken out first
  if (s.indexOf(S) < 0) return s;
  const a = s.indexOf(S), b = s.indexOf(E);
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("lib_unit_rule_out: LIBUNITRULE is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  const at = s.indexOf(HOOK);
  if (at < 0 || s.indexOf(HOOK, at + 1) >= 0) throw new Error("lib_unit_rule_out: the line in generate() is not there once");
  return s.slice(0, at) + s.slice(at + HOOK.length);
}
module.exports = { nb };
