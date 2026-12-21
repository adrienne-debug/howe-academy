/*
 * test_fixtures/nb_shortdays_out.js — NBSHORTDAYS (📅 "Practice days" for a ⏱ Short practice notebook, 2026-12-20) taken out of
 * index.html, for the control tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js),
 * and out of notebooks.js. Index: the NBSHORTDAYS_WIRE block (after NBSHORT_WIRE's end) and its line on the Customize card.
 * Notebooks: one block and nothing else (it wraps the library's builder after NBSHORT). nb_short_out.js takes it out first.
 * A tree without NBSHORTDAYS is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/nb_shortdays_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const ROW = "    ((typeof nbShortDaysRowHtml===\"function\")?nbShortDaysRowHtml(kid):\"\")+   // 📅 NBSHORTDAYS_WIRE: Practice days (a ⏱ Short practice notebook)\n";
function cut(s, S, E, who) {
  const a = s.indexOf(S), b = s.indexOf(E);
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("nb_shortdays_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
function out(s) {
  if (s.indexOf("// NBSHORTDAYS_WIRE_START") < 0) return s;
  s = cut(s, "// NBSHORTDAYS_WIRE_START", "// NBSHORTDAYS_WIRE_END\n", "NBSHORTDAYS_WIRE");
  const at = s.indexOf(ROW);
  if (at < 0 || s.indexOf(ROW, at + 1) >= 0) throw new Error("nb_shortdays_out: the Customize card line is not there once");
  return s.slice(0, at) + s.slice(at + ROW.length);
}
function nb(s) {
  if (s.indexOf("  // NBSHORTDAYS_START") < 0) return s;
  return cut(s, "  // NBSHORTDAYS_START", "  // NBSHORTDAYS_END\n", "NBSHORTDAYS");
}
module.exports = { out, nb, controlChain: "2026-12-20s" };
