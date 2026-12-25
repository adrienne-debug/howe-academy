/*
 * test_fixtures/mem_tap_out.js — MEMTAP (the 🌱 start button also switches on the Memory Path for a 5th or 6th grader,
 * 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The feature is ONE block
 * in index.html and nothing else (it sits right above // MEMPATH_START and wraps the button's tap and row), so the block is cut
 * out by its two marker lines. A tree without the feature is returned as it is; a block that is no longer found once throws.
 *   require("./test_fixtures/mem_tap_out.js").out(indexSrc)
 */
"use strict";
const A = "// MEMTAP_START", B = "// MEMTAP_END\n";
function out(s) {
  const i = s.indexOf(A); if (i < 0) return s;
  const j = s.indexOf(B, i);
  if (j < 0 || s.indexOf(A, i + 1) >= 0) throw new Error("mem_tap_out: block not found once");
  return s.slice(0, i) + s.slice(j + B.length);
}
module.exports = { out, controlChain: "2026-12-25z" };
