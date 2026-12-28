/*
 * test_fixtures/frac56_out.js — FRAC56 (the 🍕 Fractions and Decimals Path's 5th–6th grade stages, 11–22, 2026-12-25) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself. Nothing of the feature's text is pasted here,
 * so an edit inside a block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// FRAC56_START … // FRAC56_END). It has no line anywhere else.
 *   · notebooks.js: the block is cut by its marks (// NB_FRAC56_START … // NB_FRAC56_END) and its two lines in Lincoln's
 *     notebook (the lines ending in a "// NB_FRAC56:" note) are taken out whole.
 * A tree without the feature is returned as it is; a piece no longer found once throws. It wraps the FRACPATH record and
 * frnWeek, so it is newer than frac_path_out.js, which calls it first inside its own out() and nb(); control_chain.js takes
 * it out first too (controlChain).
 *   require("./test_fixtures/frac56_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// FRAC56_START", "// FRAC56_END\n", "frac56_out"); return t == null ? s : t;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  const t = cut(s, "  // NB_FRAC56_START", "  // NB_FRAC56_END\n", "frac56_out.nb"); if (t == null) return s;
  const lines = t.split("\n"), keep = lines.filter(l => !(/\bf56w\b/.test(l) && /\/\/ NB_FRAC56: /.test(l)));
  if (lines.length - keep.length !== 2) throw new Error("frac56_out.nb: expected 2 lines in Lincoln's notebook, found " + (lines.length - keep.length));
  return keep.join("\n");
}
module.exports = { out, nb, controlChain: "2026-12-25f" };
