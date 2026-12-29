/*
 * test_fixtures/hs56_out.js — HS56 + NB_HS56 (⛑️ the health unit's 5th–6th grade stages 10–14, the parent's-choice Stage
 * 15, and the My healthy habits page following them, 2026-12-25) taken out of this tree, for a test that rebuilds "the app
 * before" from the tree itself. In index.html the feature is one marked block, the last thing inside HSPATH, that shares no line
 * with any other feature, so taking it out is cutting the block. In notebooks.js it is the NB_HS56 block (right after
 * NB_HSPATH_END) and two hook-up lines in the 6th-grade notebook (each a whole line that names hs56ln). A tree without the
 * block is returned as it is; a block that is not found exactly once throws. hs_path_out.js calls these first (HS56 wraps
 * the record HSPATH builds, and NB_HS56 wraps two of NB_HSPATH's functions, so HSPATH cannot come out while HS56 is in).
 *   require("./test_fixtures/hs56_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("hs56_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./hs78_out.js").out(s);   // ⛑️ HS78 (the 7th–8th grade stages, 2026-12-28) is newer and wraps this block's record: taken out first
  s = cut(s, "// HS56_START", "// HS56_END\n", "HS56");
  if (/HS56|hs56/.test(s)) throw new Error("hs56_out: something of HS56 is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./hs78_out.js").nb(s);   // ⛑️ NB_HS78 (2026-12-28) is newer and wraps the same two functions: taken out first
  if (s.indexOf("  // NB_HS56_START") < 0) return s;
  s = cut(s, "  // NB_HS56_START", "  // NB_HS56_END\n\n", "NB_HS56");
  const hook = /^    (?:var hs56ln = |if \(hs56ln\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 2) throw new Error("hs56_out: " + n + " hook-up lines, not 2");
  s = s.replace(hook, "");
  if (/HS56|hs56/.test(s)) throw new Error("hs56_out: something of NB_HS56 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-27h" };
