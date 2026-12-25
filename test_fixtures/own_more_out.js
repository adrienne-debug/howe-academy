/*
 * test_fixtures/own_more_out.js — OWNMORE (one owner, the next two numbers, 2026-12-25: the New-card budget and the games list's
 * size become read-only when the 🎚 Minutes a day dial is set) taken out of this tree, for a test that rebuilds "the app before".
 * The change is the one block, put back to nothing (its START line through its END line). A tree without OWNMORE_START is
 * returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/own_more_out.js").out(indexSrc)
 */
"use strict";
const A = "// OWNMORE_START", B = "// OWNMORE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("own_more_out: the OWNMORE block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-25u" };
