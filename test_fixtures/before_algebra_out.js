/*
 * test_fixtures/before_algebra_out.js — BEFOREALG (the 🧩 Before Algebra Path, 2026-12-25) taken out of this tree, for a test
 * that rebuilds "the app before" from the tree itself. Nothing of the feature's text is pasted here except its own three drill
 * pieces, so an edit inside the block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// BEFOREALG_START … // BEFOREALG_END); its picture line in the drill is taken
 *     out whole; its clause (right after the Fractions one on the answer-card line) and its note at the end of that line are taken out of the line, so
 *     this fixture never has to know what else is on that line;
 *   · notebooks.js: the block is cut by its marks (// NB_BEFOREALG_START … // NB_BEFOREALG_END) and its three calls (the lines
 *     ending in a "// NB_BEFOREALG:" note: the library notebook's, and Lincoln's page and answers) are taken out whole.
 * A tree without the feature is returned as it is; a piece no longer found once throws. It put a clause on the answer-card
 * (_learnFlip) line that older fixtures look for whole, so it is newer than all of them: control_chain.js takes it out first
 * (controlChain), and story_words_out.js calls it first inside its own out() and nb().
 *   require("./test_fixtures/before_algebra_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PIECES = [
  "    if(!bigVis&&(cat===\"Patterns and Rules\"||cat===\"Before Algebra\"||cat===\"Coordinate Grid\")&&typeof bfaVis===\"function\") bigVis=bfaVis(it.prompt)||\"\";   // 🧩 BEFOREALG: the card's grid or table (never its answer)\n",
  "((cat===\"Patterns and Rules\"||cat===\"Before Algebra\"||cat===\"Coordinate Grid\")&&_catMode===\"flip\"&&!!_vocabDef)||",
  " · 🧩 BEFOREALG: a Patterns and Rules, Before Algebra or Coordinate Grid card's too"
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./algebra_steps_out.js").out(s);   // 🧩 ALGSTEPS (2026-12-28) wraps this block's record: taken out first
  const t = cut(s, "// BEFOREALG_START", "// BEFOREALG_END\n", "before_algebra_out"); if (t == null) return s;
  return PIECES.reduce((x, p, i) => { const at = x.indexOf(p);
    if (at < 0 || x.indexOf(p, at + 1) >= 0) throw new Error("before_algebra_out: piece " + i + " not found once: " + p.slice(0, 80));
    return x.slice(0, at) + x.slice(at + p.length); }, t);
}
function nb(s) {
  s = require("./math_fill_out.js").nb(s);   // ✍️ MATHFILL (2026-12-28) wraps this block's library page and guide line by name: taken out first
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./algebra_steps_out.js").nb(s);   // 🧩 ALGSTEPS (2026-12-28) stands in front of bfnKind and bfnBox: taken out first
  const t = cut(s, "  // NB_BEFOREALG_START", "  // NB_BEFOREALG_END\n", "before_algebra_out.nb"); if (t == null) return s;
  const lines = t.split("\n"), keep = lines.filter(l => !(/bfnw/.test(l) && /\/\/ NB_BEFOREALG: /.test(l)));
  if (lines.length - keep.length !== 3) throw new Error("before_algebra_out.nb: expected 3 calls, found " + (lines.length - keep.length));
  if (/bfn[A-Z]|bfnw|BFN_|bfa[A-Z]|BFA_/.test(keep.join("\n"))) throw new Error("before_algebra_out.nb: something of NB_BEFOREALG is left");
  return keep.join("\n");
}
module.exports = { out, nb, PIECES, controlChain: "2026-12-26x" };
