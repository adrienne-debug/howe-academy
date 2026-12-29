/*
 * test_fixtures/lines_functions_out.js — LINEFUNC (the 📈 Lines and Functions Path, 2026-12-28) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself. Nothing of the feature's text is pasted here except its own four
 * small pieces, so an edit inside the block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// LINEFUNC_START … // LINEFUNC_END); its picture line in the drill is taken
 *     out whole; its clause on the answer-card line and its note at the end of that line are taken out of the line; its line
 *     of the math placement check (a whole line that starts with {key:"lines",) is taken out whole. This fixture never has to
 *     know what else is on a shared line;
 *   · notebooks.js: MISSBACK is taken out first (its block holds this page's missed-card hook and its three deck names on the
 *     review list); then the block is cut by its marks (// NB_LINEFUNC_START … // NB_LINEFUNC_END) and its one call (the
 *     line ending in a "// NB_LINEFUNC:" note: the library notebook's page) is taken out whole.
 * The leftover checks skip lines over 5,000 letters long (a font or a picture written out as letters can spell anything).
 * A tree without the feature is returned as it is; a piece no longer found once throws. It put a clause on the answer-card
 * (_learnFlip) line that older fixtures look for whole, so it is newer than all of them: control_chain.js takes it out first
 * (controlChain), and story_words_out.js calls it first inside its own out() and nb().
 *   require("./test_fixtures/lines_functions_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PIECES = [
  "    if(!bigVis&&(cat===\"Slope and Lines\"||cat===\"Functions\"||cat===\"Solving Equations\")&&typeof lfpVis===\"function\") bigVis=lfpVis(it.prompt)||\"\";   // 📈 LINEFUNC: the card's line on a grid or its table (never its answer)\n",
  "((cat===\"Slope and Lines\"||cat===\"Functions\"||cat===\"Solving Equations\")&&_catMode===\"flip\"&&!!_vocabDef)||",
  " · 📈 LINEFUNC: a Slope and Lines, Functions or Solving Equations card's too"
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function once(x, p, who) { const at = x.indexOf(p);
  if (at < 0 || x.indexOf(p, at + 1) >= 0) throw new Error(who + ": piece not found once: " + p.slice(0, 80));
  return x.slice(0, at) + x.slice(at + p.length); }
function out(s) {
  let t = cut(s, "// LINEFUNC_START", "// LINEFUNC_END\n", "lines_functions_out"); if (t == null) return s;
  t = PIECES.reduce((x, p) => once(x, p, "lines_functions_out"), t);
  const lines = t.split("\n"), keep = lines.filter(l => !/\/\/ 📈 LINEFUNC: the placement line$/.test(l));
  if (lines.length - keep.length !== 1) throw new Error("lines_functions_out: expected 1 placement line, found " + (lines.length - keep.length));
  t = keep.join("\n");
  if (/LINEFUNC|lfp[A-Z]|LFP_|lines_functions|lines functions/.test(keep.filter(l => l.length < 5000).join("\n"))) throw new Error("lines_functions_out: something of LINEFUNC is left");
  return t;
}
function nb(s) {
  s = require("./math_lead_out.js").nb(s);   // 📈 MATHLEAD (2026-12-28) stands behind this block's kind reader and wraps its week and library page by name: taken out first
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name and lists its decks: taken out first
  const t = cut(s, "  // NB_LINEFUNC_START", "  // NB_LINEFUNC_END\n", "lines_functions_out.nb"); if (t == null) return s;
  const lines = t.split("\n"), keep = lines.filter(l => !/\/\/ NB_LINEFUNC: /.test(l));
  if (lines.length - keep.length !== 1) throw new Error("lines_functions_out.nb: expected 1 call, found " + (lines.length - keep.length));
  if (/lfn[A-Z]|lfnw|LFN_|lfp[A-Z]|LFP_|LINEFUNC/.test(keep.filter(l => l.length < 5000).join("\n"))) throw new Error("lines_functions_out.nb: something of NB_LINEFUNC is left");
  return keep.join("\n");
}
module.exports = { out, nb, PIECES, controlChain: "2026-12-28k" };
