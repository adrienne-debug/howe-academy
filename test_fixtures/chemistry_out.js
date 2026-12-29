/*
 * test_fixtures/chemistry_out.js — CHEMISTRY (⚗️ the high school Chemistry class, 2026-12-29) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// CHEMISTRY_START … // CHEMISTRY_END). It changed no other line: the class
 *     joins the 🎓 HSCLASS lists that came with Algebra 1, and those stay.
 *   · notebooks.js: the block is cut by its marks (// NB_CHEMISTRY_START … // NB_CHEMISTRY_END). No other line changed.
 * A tree without the feature is returned as it is. hsClass: true tells the Algebra 1 fixture that this class is newer and
 * comes out first (algebra1_out.js later()); controlChain does the same for the control chain.
 *   require("./test_fixtures/chemistry_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// CHEMISTRY_START", "// CHEMISTRY_END\n", "chemistry_out"); if (t == null) return s;
  if (/CHEMISTRY|chc[A-Z]|CHC_|chemistry_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("chemistry_out: something of CHEMISTRY is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_CHEMISTRY_START", "  // NB_CHEMISTRY_END\n", "chemistry_out.nb"); if (t == null) return s;
  if (/chn[A-Z]|CHN_|CHC_|CHEMISTRY/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("chemistry_out.nb: something of NB_CHEMISTRY is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03k" };
