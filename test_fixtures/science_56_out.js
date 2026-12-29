/*
 * test_fixtures/science_56_out.js — SCI56 + NB_SCI56 (🔬 5th and 6th grade science on top of Science Starters, the three
 * 3rd–4th catch-up stages and the weekly Science notebook page, 2026-12-25) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself. In index.html the feature is one marked block, inside SCISTART, that shares no line
 * with any other feature, so taking it out is cutting the block. In notebooks.js it is the NB_SCI56 block and two hook-up
 * lines (each a whole line that calls scNbPages: the library notebook's and the 6th-grade notebook's). A tree without the
 * block is returned as it is; a block that is not found exactly once throws. science_34_out.js calls .out first (SCI56 wraps
 * the record SCI34 builds, so SCI34 cannot come out while SCI56 is in).
 *   require("./test_fixtures/science_56_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("science_56_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./science_78_out.js").out(s);   // SCI78 (2026-12-28) wraps the record this block builds: it comes out first
  return cut(s, "// SCI56_START", "// SCI56_END\n", "SCI56");
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./science_78_out.js").nb(s);   // NB_SCI78 (2026-12-28) adds rows to this block's table: taken out first
  if (s.indexOf("  // NB_SCI56_START") < 0) return s;
  s = cut(s, "  // NB_SCI56_START", "  // NB_SCI56_END\n", "NB_SCI56");
  const hook = /^    scNbPages\([^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 2) throw new Error("science_56_out: " + n + " hook-up lines, not 2");
  s = s.replace(hook, "");
  if (/scNbPages|scWeek|SC56|NB_SCI56/.test(s)) throw new Error("science_56_out: something of NB_SCI56 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25s" };
