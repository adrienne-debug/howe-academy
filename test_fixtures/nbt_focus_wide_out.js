/*
 * test_fixtures/nbt_focus_wide_out.js — NBTFOCUSWIDE (🔍 Close up opens a full-width box large too,
 * 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through
 * control_chain.js). Index only: the one NBTFOCUSWIDE block (it wraps nbtFocusStepsAt; no other line changed). A tree
 * without it is returned as it is; a block not found once throws.
 *   require("./test_fixtures/nbt_focus_wide_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBTFOCUSWIDE_START", B = "// NBTFOCUSWIDE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("nbt_focus_wide_out: the NBTFOCUSWIDE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/nfwAt0|nfwFit0|_nfwN|nbtFocusWide|NBTFW_/.test(s)) throw new Error("nbt_focus_wide_out: something of NBTFOCUSWIDE is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-29q" };
