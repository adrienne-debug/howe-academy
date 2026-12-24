/*
 * test_fixtures/unit_flow_out.js — UNITFLOW (🧭 Unit paths: inside a family the next unit starts by itself, 2026-12-24) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself. The change is the one block, put back to nothing:
 * everything from its START line through its END line (its hooks wrap functions from inside the block), plus the ONE hook line
 * where the app's listeners start (uflListen).
 * A tree without UNITFLOW_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/unit_flow_out.js").out(indexSrc)
 */
"use strict";
const A = "// UNITFLOW_START", B = "// UNITFLOW_END\n";
const H = "    if(typeof uflListen===\"function\") uflListen();   // 🧭 UNITFLOW: the family's unit-path switches (settings/unitFlow) arrive with the rest\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("unit_flow_out: the UNITFLOW block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  const h = s.indexOf(H);
  if (h < 0 || s.indexOf(H, h + 1) >= 0) throw new Error("unit_flow_out: the hook line is not found once");
  return s.slice(0, h) + s.slice(h + H.length);
}
module.exports = { out, H, controlChain: "2026-12-24v" };
