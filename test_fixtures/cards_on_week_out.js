/*
 * test_fixtures/cards_on_week_out.js — CARDSONWEEK (🃏 card practice goes on a new child's week by itself when their units
 * start, 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the tree itself (control_chain.js).
 * Index only: the one CARDSONWEEK block right after NEWFAMLEFT_END. A tree without it is returned as it is; a block not found
 * exactly once throws.
 *   require("./test_fixtures/cards_on_week_out.js").out(indexSrc)
 */
"use strict";
const A = "// CARDSONWEEK_START", B = "// CARDSONWEEK_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("cards_on_week_out: the CARDSONWEEK block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-29p" };
