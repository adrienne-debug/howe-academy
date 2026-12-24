/*
 * test_fixtures/first_week_ask_out.js — FIRSTWEEKASK (🆕 the first week is asked for again the moment a plan appears, 2026-12-24)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through
 * control_chain.js). Index only: the one FIRSTWEEKASK block (it wraps currOnValue from inside; no other line changed). A tree without it is
 * returned as it is; a block not found once throws.
 *   require("./test_fixtures/first_week_ask_out.js").out(indexSrc)
 */
"use strict";
const A = "// FIRSTWEEKASK_START", B = "// FIRSTWEEKASK_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("first_week_ask_out: the FIRSTWEEKASK block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (s.indexOf("fwaAsk") >= 0 || s.indexOf("fwaCurr0") >= 0) throw new Error("first_week_ask_out: something of FIRSTWEEKASK is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-24q" };
