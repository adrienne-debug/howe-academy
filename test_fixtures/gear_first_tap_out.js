/*
 * test_fixtures/gear_first_tap_out.js — GEARFIRSTTAP (⚙️ the gear button opens on the first tap, 2026-12-24) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js). Index only:
 * the one GEARFIRSTTAP block (it wraps toggleAdmin from inside; no other line changed). A tree without it is returned as it is;
 * a block not found once throws.
 *   require("./test_fixtures/gear_first_tap_out.js").out(indexSrc)
 */
"use strict";
const A = "// GEARFIRSTTAP_START", B = "// GEARFIRSTTAP_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("gear_first_tap_out: the GEARFIRSTTAP block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (s.indexOf("gftToggle0") >= 0) throw new Error("gear_first_tap_out: something of GEARFIRSTTAP is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-24s" };
