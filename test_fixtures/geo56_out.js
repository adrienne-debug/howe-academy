/*
 * test_fixtures/geo56_out.js — GEO56 (the Geography Path's Stages 16–21 · the six 5th–6th grade side stages, 2026-12-25)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. In index.html the feature is ONE
 * marked block and nothing else (it wraps the 3rd–4th stages' helpers from inside), so the block is cut out whole. A tree
 * without GEO56_START is returned as it is. It is newer than geo_maps_out.js and sits right after the GEOMAPS block that
 * fixture looks for, so it comes out first (controlChain).
 *   require("./test_fixtures/geo56_out.js").out(indexSrc)
 *   require("./test_fixtures/geo56_out.js").nb(notebooksSrc)
 */
"use strict";
function out(s) {
  s = require("./side_seq_out.js").out(s);   // ➡ SIDESEQ (2026-12-25) wraps this block's ➡ and sits right after it: taken out first
  const A = "// GEO56_START", B = "// GEO56_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("geo56_out: GEO56 is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  // GRADE56 (the start button's 5th and 6th grade rows) has its own G56_AT / G56_NOT / G56_FLOW / G56_GRADES, so the names are GEO56's own
  if (/g56[A-Z]|G56_(?:ALSO|LAKES?_|MAIN|PICK|REGION_|STAGES|TIME_|WORDS)|GEO56/.test(s)) throw new Error("geo56_out: something of GEO56 is left");
  return s;
}
// notebooks.js: the NB_GEO56 block and its two hook-up lines in the 6th-grade notebook (whole lines that name g56ln), for a
// test that rebuilds "the notebook before". A file without the block is returned as it is.
function nb(s) {
  s = require("./geo78_out.js").nb(s);   // 🌏 NB_GEO78 (2026-12-28) joins this block's kinds and sits right after it: taken out first
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  const A = "  // NB_GEO56_START", B = "  // NB_GEO56_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("geo56_out: NB_GEO56 is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (var g56ln = |if \(g56ln\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 2) throw new Error("geo56_out: " + n + " hook-up lines, not 2");
  s = s.replace(hook, "");
  if (/g56[A-Zl]|G56_|NB_GEO56/.test(s)) throw new Error("geo56_out: something of NB_GEO56 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25n" };
