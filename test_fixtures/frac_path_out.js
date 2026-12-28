/*
 * test_fixtures/frac_path_out.js — FRACPATH (the 🍕 Fractions and Decimals Path, 2026-12-24) taken out of this tree, for a test
 * that rebuilds "the app before" from the tree itself. Nothing of the feature's text is pasted here except its own three drill
 * pieces, so an edit inside the block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// FRACPATH_START … // FRACPATH_END); its picture line in the drill is taken
 *     out whole; its clause (first on the answer-card line) and its note at the end of that line are taken out of the line, so
 *     this fixture never has to know what else is on that line;
 *   · notebooks.js: the block is cut by its marks (// NB_FRACPATH_START … // NB_FRACPATH_END) and its two calls (the lines
 *     ending in a "// NB_FRACPATH:" note) are taken out whole.
 * A tree without the feature is returned as it is; a piece no longer found once throws. It put a clause on the answer-card
 * (_learnFlip) line that older fixtures look for whole, so it is newer than all of them: control_chain.js takes it out first
 * (controlChain), and story_words_out.js / pv1000_out.js call it first inside their own out().
 *   require("./test_fixtures/frac_path_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PIECES = [
  "    if(!bigVis&&(cat===\"Fractions\"||cat===\"Decimals\")&&typeof fraVis===\"function\") bigVis=fraVis(it.prompt)||\"\";   // 🍕 FRACPATH: the card's picture (never its answer)\n",
  "((cat===\"Fractions\"||cat===\"Decimals\")&&_catMode===\"flip\"&&!!_vocabDef)||",
  " · 🍕 FRACPATH: a Fractions or Decimals card's too"
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./frac56_out.js").out(s);   // 🍕 FRAC56 (2026-12-25, Stages 11–22) wraps this path's record and reads its names: taken out first
  const t = cut(s, "// FRACPATH_START", "// FRACPATH_END\n", "frac_path_out"); if (t == null) return s;
  return PIECES.reduce((x, p, i) => { const at = x.indexOf(p);
    if (at < 0 || x.indexOf(p, at + 1) >= 0) throw new Error("frac_path_out: piece " + i + " not found once: " + p.slice(0, 80));
    return x.slice(0, at) + x.slice(at + p.length); }, t);
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./frac_tb_out.js").nb(s);   // 🍕 NB_FRACTB (2026-12-26) wraps frnKind and frnBox: newest, taken out first
  s = require("./frac56_out.js").nb(s);   // 🍕 NB_FRAC56 (2026-12-25) wraps frnWeek: taken out first
  const t = cut(s, "  // NB_FRACPATH_START", "  // NB_FRACPATH_END\n", "frac_path_out.nb"); if (t == null) return s;
  const lines = t.split("\n"), keep = lines.filter(l => !(/frnWeek\(ctx, wn\)/.test(l) && /\/\/ NB_FRACPATH: /.test(l)));
  if (lines.length - keep.length !== 2) throw new Error("frac_path_out.nb: expected 2 calls, found " + (lines.length - keep.length));
  return keep.join("\n");
}
module.exports = { out, nb, PIECES, controlChain: "2026-12-24f" };
