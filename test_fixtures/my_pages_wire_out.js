/*
 * test_fixtures/my_pages_wire_out.js — MYPAGES_WIRE (📎 My pages, step 2: the add screen and the app's side, 2026-12-25,
 * test_my_pages_wire.js) taken out of this tree, for a test that rebuilds "the app before" from the tree itself
 * (test_drill_pause through control_chain.js). Index only: the one MYPAGES_WIRE block (it wraps haNbContext, nbDgPrefetch,
 * nbWkDgFetch, nbDgPersistCursor and nbWkCarry from inside) and the one marked line that draws its card on the Notebook tab.
 * A tree without it is returned as it is; a block not found once throws.
 *   require("./test_fixtures/my_pages_wire_out.js").out(indexSrc)
 */
"use strict";
const A = "// MYPAGES_WIRE_START", B = "// MYPAGES_WIRE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("my_pages_wire_out: the MYPAGES_WIRE block is not found once");
  s = (s.slice(0, a) + s.slice(b + B.length)).split("\n").filter((l) => !/\/\/ MYPAGES_WIRE: /.test(l)).join("\n");
  if (/myw[A-Z]|MYW_|_myw[A-Z]|MYPAGES_WIRE/.test(s)) throw new Error("my_pages_wire_out: something of MYPAGES_WIRE is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-25y" };
