/*
 * test_fixtures/page_turns_wire_out.js — PAGETURNS_WIRE (📄 Pages a day, the app's side, 2026-12-24) taken out of this tree, for
 * a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js). Index only: the one
 * PAGETURNS_WIRE block (it wraps haNbContext and nbSetupRowHtml from inside; no other line changed). A tree without it is
 * returned as it is; a block not found once throws.
 *   require("./test_fixtures/page_turns_wire_out.js").out(indexSrc)
 */
"use strict";
const A = "// PAGETURNS_WIRE_START", B = "// PAGETURNS_WIRE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("page_turns_wire_out: the PAGETURNS_WIRE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/ptw[A-Z]|PTW_/.test(s)) throw new Error("page_turns_wire_out: something of PAGETURNS_WIRE is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-26w" };
