/*
 * test_fixtures/muldiv_up_out.js — MULDIVUP (stages 11 to 17 of the Multiplying & Dividing Path, 2026-12-25) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself. In index.html the feature is ONE block and nothing else
 * (it sits just above // MULDIVPATH_END and puts its record over the path's own), so the block is cut out by its two marker
 * lines. In notebooks.js it is the NB_MULDIVUP block (just above // NB_MULDIV_END) and seven hook-up lines, each a whole line
 * that ends in a "// NB_MULDIVUP:" note. A tree without the feature is returned as it is; a change that is no longer found throws.
 *   require("./test_fixtures/muldiv_up_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 * test_fixtures/muldiv_path_out.js calls both first: its own change is the MULDIVPATH block as it was, without this one inside.
 */
"use strict";
function cut(s, a, b, who) {
  const i = s.indexOf(a); if (i < 0) return s;
  const j = s.indexOf(b, i);
  if (j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error("muldiv_up_out" + who + ": block not found once: " + a);
  return s.slice(0, i) + s.slice(j + b.length);
}
function out(s) {
  const r = cut(s, "// MULDIVUP_START", "// MULDIVUP_END\n", "");
  if (r !== s && r.indexOf("}\n// MULDIVPATH_END\n") < 0) throw new Error("muldiv_up_out: the block is no longer just above // MULDIVPATH_END");
  if (/MULDIVUP|mdu[A-Z]|MDU_/.test(r)) throw new Error("muldiv_up_out: something of MULDIVUP is left");
  return r;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf("// NB_MULDIVUP_START") < 0) return s;
  s = cut(s, "  // NB_MULDIVUP_START", "  // NB_MULDIVUP_END\n", ".nb");
  let n = 0;
  s = s.replace(/^    (?:var mdu[A-Z][a-z]? = mdu?p?(?:Fm)?Week\(ctx, wn\);|if \(mdu[A-Z][a-z]?\) )[^\n]*\/\/ NB_MULDIVUP:[^\n]*\n/gm, () => { n++; return ""; });
  if (n !== 7 || /NB_MULDIVUP|mdu[A-Z]|MDU_/.test(s)) throw new Error("muldiv_up_out.nb: the seven hook-up lines are not found (" + n + ")");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25b" };
