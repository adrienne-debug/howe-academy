/*
 * test_fixtures/modern_world_out.js — MODWORLD (🌍 Modern World History, a high school class built the way Algebra 1 was,
 * 2026-12-29) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// MODWORLD_START … // MODWORLD_END); its one line in the see-it-first
 *     block (the hard chapters join the cards a mom may leave out) is taken out whole; while the class list's block is in the
 *     tree, the stand-in row this class replaced is put back and the sentence about it in that block's comment goes.
 *   · notebooks.js: the block is cut by its marks (// NB_MODWORLD_START … // NB_MODWORLD_END).
 * A tree without the feature is returned as it is; a piece no longer found once throws. hsClass: the Algebra 1 fixture (the
 * first class, which owns the shared 🎓 HSCLASS lines) takes every later class out first.
 *   require("./test_fixtures/modern_world_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const HARD_LINE = "if(typeof MWC_HARD===\"object\"&&MWC_HARD) MWC_HARD.forEach(function(g){ PCG_OPTIONAL.push(g.slice()); });   // 🌍 MODWORLD: the hard chapters of the Modern World History class stay in too, unless a mom leaves one out for a child (her choice 2026-12-28, \"Same rule\" as 7th–8th)\n";
// the class list's block as it was before this class: [the text now, the text before]
const LIST = [
  ["\n  {key:\"money_teens\"", "\n  {key:\"world_history\",name:\"World history\",subject:\"social\",usual:[\"10\"],after:[],what:\"the story of the world in time order, first cities to today\",parts:[[\"World History\",1]]},\n  {key:\"money_teens\""],
  ["// Modern World History is written (its own unit, block MODWORLD): its stand-in row \"World history\" is gone.\n", ""]
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function swap(x, now, before, who) { const at = x.indexOf(now);
  if (at < 0 || x.indexOf(now, at + 1) >= 0) throw new Error(who + ": piece not found once: " + now.slice(0, 80));
  return x.slice(0, at) + before + x.slice(at + now.length); }
function out(s) {
  let t = cut(s, "// MODWORLD_START", "// MODWORLD_END\n", "modern_world_out"); if (t == null) return s;
  if (t.indexOf(HARD_LINE) >= 0) t = swap(t, HARD_LINE, "", "modern_world_out");
  if (t.indexOf("// HSCOURSES_START") >= 0) t = LIST.reduce((x, p) => swap(x, p[0], p[1], "modern_world_out"), t);
  if (/MODWORLD|mwc[A-Z]|MWC_|modern_world/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("modern_world_out: something of MODWORLD is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_MODWORLD_START", "  // NB_MODWORLD_END\n", "modern_world_out.nb"); if (t == null) return s;
  if (/mwn[A-Z]|MWN_|MWC_|MODWORLD/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("modern_world_out.nb: something of NB_MODWORLD is left");
  return t;
}
module.exports = { out, nb, HARD_LINE, LIST, controlChain: "2027-01-03h", hsClass: true };
