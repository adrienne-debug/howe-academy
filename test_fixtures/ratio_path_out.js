/*
 * test_fixtures/ratio_path_out.js — RATIOPATH (the ⚖️ Ratios, Percents & Negative Numbers Path, 2026-12-25) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself. Nothing of the feature's text is pasted here except
 * its own three drill pieces, so an edit inside the block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// RATIOPATH_START … // RATIOPATH_END); its picture line in the drill is taken
 *     out whole; its clause (on the answer-card line, behind the Fractions one) and its note at the end of that line are taken out of the line, so
 *     this fixture never has to know what else is on that line;
 *   · notebooks.js: the block is cut by its marks (// NB_RATIOPATH_START … // NB_RATIOPATH_END) and its three calls (the lines
 *     ending in a "// NB_RATIOPATH:" note: the library's, Lincoln's page, Lincoln's answers) are taken out whole.
 * A tree without the feature is returned as it is; a piece no longer found once throws. It put a clause on the answer-card
 * (_learnFlip) line that older fixtures look for whole, so it is newer than all of them: control_chain.js takes it out first
 * (controlChain), and story_words_out.js calls it first inside its own out() and nb().
 *   require("./test_fixtures/ratio_path_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PIECES = [
  "    if(!bigVis&&(cat===\"Ratios and Percents\"||cat===\"Negative Numbers\")&&typeof rpnVis===\"function\") bigVis=rpnVis(it.prompt)||\"\";   // ⚖️ RATIOPATH: the card's picture, when it has one (never its answer)\n",
  "((cat===\"Ratios and Percents\"||cat===\"Negative Numbers\")&&_catMode===\"flip\"&&!!_vocabDef)||",
  " · ⚖️ RATIOPATH: a Ratios and Percents or Negative Numbers card's too"
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./ratio78_out.js").out(s);   // ⚖️ RATIO78 (2026-12-28, Stages 11–19) wraps this path's record and reads its names: taken out first
  s = require("./money_56_out.js").out(s);   // 🏦 MONEY56 (2026-12-25) reads this block's stage list for the cards its Stage 18 shares: taken out first
  const t = cut(s, "// RATIOPATH_START", "// RATIOPATH_END\n", "ratio_path_out"); if (t == null) return s;
  return PIECES.reduce((x, p, i) => { const at = x.indexOf(p);
    if (at < 0 || x.indexOf(p, at + 1) >= 0) throw new Error("ratio_path_out: piece " + i + " not found once: " + p.slice(0, 80));
    return x.slice(0, at) + x.slice(at + p.length); }, t);
}
function nb(s) {
  s = require("./math_fill_out.js").nb(s);   // ✍️ MATHFILL (2026-12-28) wraps this block's library page and guide line by name: taken out first
  s = require("./ratio78_out.js").nb(s);   // ⚖️ NB_RATIO78 (2026-12-28) wraps this block's kind reader and box maker: taken out first
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  const t = cut(s, "  // NB_RATIOPATH_START", "  // NB_RATIOPATH_END\n", "ratio_path_out.nb"); if (t == null) return s;
  const lines = t.split("\n"), keep = lines.filter(l => !(/rpnw/.test(l) && /\/\/ NB_RATIOPATH: /.test(l)));
  if (lines.length - keep.length !== 3) throw new Error("ratio_path_out.nb: expected 3 calls, found " + (lines.length - keep.length));
  return keep.join("\n");
}
module.exports = { out, nb, PIECES, controlChain: "2026-12-25c" };
