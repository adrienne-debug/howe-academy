/*
 * test_fixtures/measure_up_out.js — MEASUREUP (the Kindergarten stages and stages 9–15 of the Measure and Graphs Path, elapsed
 * time on the Clock Path, Ellis's Measurements hook-up, 2026-12-24) taken out of this tree, for a test that rebuilds "the app
 * before". Both changes are one marked block that edits no other line: index.html MEASUREUP (right after MEASUREPATH_END) and
 * notebooks.js NB_MEASUREUP (right after NB_MEASUREPATH_END). A tree without the block is returned as it is; a block that is
 * no longer one piece throws.
 *   require("./test_fixtures/measure_up_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const GEOVOL = require("./geo_vol_out.js");   // GEOVOL (2026-12-25) wraps this block's work and names it: taken out first
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("measure_up_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = GEOVOL.out(s);
  s = cut(s, "// MEASUREUP_START", "// MEASUREUP_END\n", "MEASUREUP");
  if (/MEASUREUP|MUP_|_mupWas|mupScale|mupRect|mupPlot/.test(s)) throw new Error("measure_up_out: something of MEASUREUP is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = GEOVOL.nb(s);
  s = cut(s, "  // NB_MEASUREUP_START", "  // NB_MEASUREUP_END\n", "NB_MEASUREUP");
  if (/NB_MEASUREUP|MUP_|mupNb|mupScan|mupHeld|mupScale/.test(s)) throw new Error("measure_up_out: something of NB_MEASUREUP is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25m" };
