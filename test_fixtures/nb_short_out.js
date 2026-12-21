/*
 * test_fixtures/nb_short_out.js — NBSHORT (⏱ "Short practice" for a 📚 library notebook, 2026-12-18) taken out of index.html, for
 * the control tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js), and out of
 * notebooks.js for test_nb_short.js. Index: the NBSHORT_WIRE block (after NBSETUP's end) and its line on the Customize card.
 * Notebooks: NBSHORT is one block and nothing else (it wraps the library's builders), so taking it out is cutting the block.
 * A tree without NBSHORT is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/nb_short_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const ROW = "    ((typeof nbShortRowHtml===\"function\")?nbShortRowHtml(kid):\"\")+   // ⏱ NBSHORT_WIRE: Size (a 📚 library notebook)\n";
function cut(s, S, E, who) {
  const a = s.indexOf(S), b = s.indexOf(E);
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("nb_short_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
function out(s) {
  s = require("./nb_shortdays_out.js").out(s);   // 📅 NBSHORTDAYS (2026-12-20) is newer and sits right after this block: taken out first
  if (s.indexOf("// NBSHORT_WIRE_START") < 0) return s;
  s = cut(s, "// NBSHORT_WIRE_START", "// NBSHORT_WIRE_END\n", "NBSHORT_WIRE");
  const at = s.indexOf(ROW);
  if (at < 0 || s.indexOf(ROW, at + 1) >= 0) throw new Error("nb_short_out: the Customize card line is not there once");
  return s.slice(0, at) + s.slice(at + ROW.length);
}
function nb(s) {
  s = require("./nb_shortdays_out.js").nb(s);   // 📅 NBSHORTDAYS: it wraps this block's builder — taken out first
  if (s.indexOf("  // NBSHORT_START") < 0) return s;
  return cut(s, "  // NBSHORT_START", "  // NBSHORT_END\n", "NBSHORT");
}
module.exports = { out, nb, controlChain: "2026-12-18s" };
