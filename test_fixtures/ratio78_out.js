/*
 * test_fixtures/ratio78_out.js — RATIO78 (the ⚖️ Ratios, Percents & Negative Numbers Path's 7th grade stages, 11–19,
 * 2026-12-28) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Nothing of the feature's
 * text is pasted here except the marks it is found by, so an edit inside a block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// RATIO78_START … // RATIO78_END); its three rungs on the math placement
 *     check's ratio line (the note line and the three lines after it) are taken out, the comma they needed goes, and the line's
 *     last stage goes back to 10.
 *   · notebooks.js: the block is cut by its marks (// NB_RATIO78_START … // NB_RATIO78_END). It has no line anywhere else.
 * A tree without the feature is returned as it is; a piece no longer found once throws. It wraps the RATIOPATH record and the
 * page's kind reader and box maker, so it is newer than ratio_path_out.js, which calls it first inside its own out() and nb();
 * control_chain.js takes it out first too (controlChain).
 *   require("./test_fixtures/ratio78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const NOTE = "      // RATIO78 (2026-12-28, the 7th–8th grade build): three 7th grade rungs for the path's Stages 11–19\n";
const RUNGS = ['      ["proportion",8,', '      ["percentChange",8,', '      ["negFrac",8,'];
const ENDS = ['{key:"ratio",name:"Ratios, percents and numbers below zero",from:6,ends:{"ratio":19},', '{key:"ratio",name:"Ratios, percents and numbers below zero",from:6,ends:{"ratio":10},'];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function once(s, p, who) { const at = s.indexOf(p); if (at < 0 || s.indexOf(p, at + 1) >= 0) throw new Error("ratio78_out: " + who + " not found once"); return at; }
function out(s) {
  let t = cut(s, "// RATIO78_START", "// RATIO78_END\n", "ratio78_out"); if (t == null) return s;
  const n = once(t, NOTE, "the placement note");
  let e = n + NOTE.length;
  RUNGS.forEach((r, i) => { if (t.indexOf(r, e) !== e) throw new Error("ratio78_out: placement rung " + i + " is not where it was"); e = t.indexOf("\n", e) + 1; });
  if (t.slice(n - 2, n) !== ",\n") throw new Error("ratio78_out: the rung before the new ones does not end in a comma");
  t = t.slice(0, n - 2) + "\n" + t.slice(e);
  const at = once(t, ENDS[0], "the ratio line");
  return t.slice(0, at) + ENDS[1] + t.slice(at + ENDS[0].length);
}
function nb(s) {
  const t = cut(s, "  // NB_RATIO78_START", "  // NB_RATIO78_END\n", "ratio78_out.nb"); return t == null ? s : t;
}
module.exports = { out, nb, controlChain: "2026-12-28a" };
