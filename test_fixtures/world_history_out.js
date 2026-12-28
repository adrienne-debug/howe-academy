/*
 * test_fixtures/world_history_out.js — WORLDHIST (🏺 the World History Path, 2026-12-24) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. In index.html the feature is one marked block that shares no line with any
 * other feature, so taking it out is cutting the block. In notebooks.js it is the NB_WORLDHIST block and six hook-up lines
 * (each a whole line that calls whNbPages, one per notebook). A tree without the block is returned as it is; a block that is
 * not found exactly once throws.
 *   require("./test_fixtures/world_history_out.js").out(indexSrc)
 *   require("./test_fixtures/world_history_out.js").nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("world_history_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) { return cut(s, "// WORLDHIST_START", "// WORLDHIST_END\n", "WORLDHIST"); }
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf("  // NB_WORLDHIST_START") < 0) return s;
  s = cut(s, "  // NB_WORLDHIST_START", "  // NB_WORLDHIST_END\n", "NB_WORLDHIST");
  const hook = /^    whNbPages\([^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 6) throw new Error("world_history_out: " + n + " hook-up lines, not 6");
  s = s.replace(hook, "");
  if (/whNbPages|whWeek|WH_TL|NB_WORLDHIST/.test(s)) throw new Error("world_history_out: something of NB_WORLDHIST is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24w" };
