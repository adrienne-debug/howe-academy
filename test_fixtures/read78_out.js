/*
 * test_fixtures/read78_out.js — READ78 (the 7th–8th grade reading skills, Stages 23–28 on the end of the Story Words Path,
 * with the Story words notebook page that follows them, 2026-12-28) taken out of this tree, for a test that rebuilds "the app
 * before" from the tree itself. index.html: the marked block, which sits right after READ56_END and wraps the path's registry
 * row, stwText and stwVis, so no other line changed. notebooks.js: the marked block (right after NB_READ56_END), which wraps
 * swWeek, swBody and swKey; no other line changed there either. A tree without the block is returned as it is; anything of it
 * left behind throws. read56_out.js runs it first (out and nb): READ78 is newer and sits between READ56_END and
 * CLOCKPATH_START.
 *   require("./test_fixtures/read78_out.js").out(indexSrc)
 *   require("./test_fixtures/read78_out.js").nb(notebooksSrc)
 */
"use strict";
function out(s) {
  const A = "// READ78_START", B = "// READ78_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("read78_out: READ78 is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/READ78|R78_|_r78[A-Z]/.test(s)) throw new Error("read78_out: something of READ78 is left");
  return s;
}
function nb(s) {
  const A = "  // NB_READ78_START", B = "  // NB_READ78_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("read78_out: NB_READ78 is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/NB_READ78|R78_|\br78[A-Z]/.test(s)) throw new Error("read78_out: something of NB_READ78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28r" };
