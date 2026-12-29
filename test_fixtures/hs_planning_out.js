/*
 * test_fixtures/hs_planning_out.js — HSPLANNING (🎓 Planning, the high school class with no drill cards, Adrienne 2026-12-29:
 * "Yes, build all 17") taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: ONE marked block (// HSPLANNING_START … // HSPLANNING_END), right under the 🗓️ Planning path card's block. It
 *     wraps that card's and the class list's functions from inside the block, so no other line changed.
 *   · notebooks.js: ONE marked block (// NB_HSPLAN_START … // NB_HSPLAN_END), right under the Planning path's pages. It wraps
 *     the path's page maker from inside the block, so no other line changed.
 * Both blocks name the Planning path's functions, so they are newer than that path's fixture: plan_path_out.js calls this one
 * first, and the control chain takes it out first (controlChain). A tree without the feature is returned as it is; a start mark
 * with no end mark, or two blocks, throws.
 *   require("./test_fixtures/hs_planning_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || (a > 0 && s[a - 1] !== "\n")) throw new Error(who + ": the block is not found once, whole");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// HSPLANNING_START", "// HSPLANNING_END\n", "hs_planning_out");
  if (t !== s && /HSPLANNING|hsk[A-Z]|HSK_|_hskDrop/.test(t.split("\n").filter((l) => l.length < 5000).join("\n"))) throw new Error("hs_planning_out: something of HSPLANNING is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_HSPLAN_START", "  // NB_HSPLAN_END\n", "hs_planning_out.nb");
  if (t !== s && /NB_HSPLAN|hsk[A-Z]|HSK_/.test(t)) throw new Error("hs_planning_out.nb: something of NB_HSPLAN is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03j" };
