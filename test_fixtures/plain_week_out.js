/*
 * test_fixtures/plain_week_out.js — PLAINWEEK (🗓 school weeks for a family with no lesson book: Mom's "Start our school weeks"
 * card, 2026-12-24) taken out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause
 * through control_chain.js). Index only: the one PLAINWEEK block (it sits right after NBFIRSTWEEK and wraps saMomDayHtml and
 * the Customize card's set-up row). A tree without it is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/plain_week_out.js").out(indexSrc)
 */
"use strict";
const A = "// PLAINWEEK_START", B = "// PLAINWEEK_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("plain_week_out: the PLAINWEEK block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24w" };
