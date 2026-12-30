/*
 * test_fixtures/place_check_out.js — PLACECHECK (the on-screen placement checks for reading, math and spelling, and how a result
 * sets where a new child's units start, 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. The change is the one block, put back to nothing: everything from its START line through its END line.
 * A tree without PLACECHECK_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/place_check_out.js").out(indexSrc)
 */
"use strict";
const A = "// PLACECHECK_START", B = "// PLACECHECK_END\n";
function out(s) {
  s = require("./hs_catchup_out.js").out(s);   // 🧭 HSCATCHUP (2026-12-29) reads these checks' steps by their keys: taken out first
  s = require("./place78_out.js").out(s);   // 🧭 PLACE78 (2026-12-28) adds steps to these checks: taken out first
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("place_check_out: the PLACECHECK block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-25p" };
