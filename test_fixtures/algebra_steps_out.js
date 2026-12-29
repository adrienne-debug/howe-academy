/*
 * test_fixtures/algebra_steps_out.js — ALGSTEPS (🧩 the Before Algebra Path's stages 11–17: square numbers and square roots,
 * then the 7th–8th grade algebra steps, 2026-12-28) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. Nothing of the feature's text is pasted here except its own drill pieces and its three deck-list entries, so an
 * edit inside a block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// ALGSTEPS_START … // ALGSTEPS_END); its picture line in the drill is taken
 *     out whole; its clause on the answer-card line and its note at the end of that line are taken out of the line.
 *   · notebooks.js: the block is cut by its marks (// NB_ALGSTEPS_START … // NB_ALGSTEPS_END). It has no call of its own (the
 *     Before algebra page's calls are NB_BEFOREALG's). Its deck name is taken out of the three lists it joined (the 🔁 "Giving
 *     trouble" card's and the daily Look back box's two), where those blocks are still in the tree.
 * A tree without the feature is returned as it is; a piece no longer found once throws. It wraps the BEFOREALG record, bfnKind
 * and bfnBox, so it is newer than before_algebra_out.js, which calls it first inside its own out() and nb(); control_chain.js
 * takes it out first too (controlChain).
 *   require("./test_fixtures/algebra_steps_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PIECES = [
  "    if(!bigVis&&cat===\"Algebra Steps\"&&typeof alsVis===\"function\") bigVis=alsVis(it.prompt)||\"\";   // 🧩 ALGSTEPS: the card's number line or square of dots (never its answer)\n",
  "(cat===\"Algebra Steps\"&&_catMode===\"flip\"&&!!_vocabDef)||",
  " · 🧩 ALGSTEPS: an Algebra Steps card's too"
];
// [the block that holds the list, the list entry]: taken out only while that block is in the tree
const NB_PIECES = [
  ["// MISSBACK_START", "|Coordinate Grid|Algebra Steps"],   // no closing quote: 📈 LINEFUNC (2026-12-28) lists its three decks after this one
  ["// LOOKBACK_START", "\"Coordinate Grid\", \"Algebra Steps\"]);"],
  ["// LOOKBACK_START", "\"Coordinate Grid\": \"Algebra\", \"Algebra Steps\": \"Algebra\","]
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// ALGSTEPS_START", "// ALGSTEPS_END\n", "algebra_steps_out"); if (t == null) return s;
  return PIECES.reduce((x, p, i) => { const at = x.indexOf(p);
    if (at < 0 || x.indexOf(p, at + 1) >= 0) throw new Error("algebra_steps_out: piece " + i + " not found once: " + p.slice(0, 80));
    return x.slice(0, at) + x.slice(at + p.length); }, t);
}
function nb(s) {
  const t = cut(s, "  // NB_ALGSTEPS_START", "  // NB_ALGSTEPS_END\n", "algebra_steps_out.nb"); if (t == null) return s;
  const r = NB_PIECES.reduce((x, q, i) => { if (x.indexOf(q[0]) < 0) return x;
    const at = x.indexOf(q[1]); if (at < 0 || x.indexOf(q[1], at + 1) >= 0) throw new Error("algebra_steps_out.nb: list entry " + i + " not found once");
    return x.slice(0, at) + q[1].replace(/\|Algebra Steps|, "Algebra Steps": "Algebra"|, "Algebra Steps"/, "") + x.slice(at + q[1].length); }, t);
  // (🌱 LIB78, 2026-12-28, names the deck for the 7th–8th Today's math and stays in: with no such card it does nothing)
  if (/\baln[A-Z]|\bALN_|\bals[A-Z]|\bALS_|Algebra Steps/.test(require("./lib78_out.js").nb(r))) throw new Error("algebra_steps_out.nb: something of NB_ALGSTEPS is left");
  return r;
}
module.exports = { out, nb, PIECES, controlChain: "2026-12-28a" };
