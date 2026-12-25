/*
 * test_fixtures/page_turns_order_out.js — PAGETURNS_ORDER (the paper prints in day order, 2026-12-25) taken out of this tree, for
 * a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js). Index only: the one
 * marked piece of a line inside 🖨 Print days (ctx.nbDayOrder=true). A tree without it is returned as it is; a piece found more
 * than once throws.
 *   require("./test_fixtures/page_turns_order_out.js").out(indexSrc)
 */
"use strict";
const A = " ctx.nbDayOrder=true /* PAGETURNS_ORDER (2026-12-25): this is paper, so with Pages a day on it prints in day order */;";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  if (s.indexOf(A, a + 1) >= 0) throw new Error("page_turns_order_out: the PAGETURNS_ORDER piece is not found once");
  s = s.slice(0, a) + s.slice(a + A.length);
  if (/nbDayOrder|PAGETURNS_ORDER/.test(s)) throw new Error("page_turns_order_out: something of PAGETURNS_ORDER is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-27a" };
