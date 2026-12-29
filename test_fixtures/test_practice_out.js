/*
 * test_fixtures/test_practice_out.js — TESTPRAC (🎯 Test practice, the high school class in the style of the PSAT, the SAT and
 * the ACT, 2026-12-29) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// TESTPRAC_START … // TESTPRAC_END).
 *   · notebooks.js: the block is cut by its marks (// NB_TESTPRAC_START … // NB_TESTPRAC_END).
 * The class edits no shared line: it only pushes onto the 🎓 HSCLASS lists from its own two blocks. hsClass: true tells the
 * Algebra 1 fixture (which owns those lists' shared lines) to take this class out first.
 * A tree without the feature is returned as it is; marks not found once throw.
 *   require("./test_fixtures/test_practice_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// TESTPRAC_START", "// TESTPRAC_END\n", "test_practice_out");
  if (/TESTPRAC|hstp[A-Z]|HSTP_|test_practice_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("test_practice_out: something of TESTPRAC is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_TESTPRAC_START", "  // NB_TESTPRAC_END\n", "test_practice_out.nb");
  if (/hstn[A-Z]|HSTN_|HSTP_|TESTPRAC/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("test_practice_out.nb: something of NB_TESTPRAC is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03r" };
