/*
 * test_fixtures/pcgate_out.js — PCGATE (👀 a parent's-choice topic goes in only after a parent has seen its cards and said
 * yes, 2026-12-28) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The feature is one
 * marked block in index.html (right after PLANPATH_END) that shares no line with any other feature: it wraps the functions
 * it holds (_ustApply, geocSides, unitStageEnroll …) from inside the block, so taking it out is cutting the block. A tree
 * without the block is returned as it is; a block that is not found exactly once throws.
 *   require("./test_fixtures/pcgate_out.js").out(indexSrc)
 */
"use strict";
function out(s) {
  const A = "// PCGATE_START", B = "// PCGATE_END\n";
  s = require("./us_start_out.js").out(s);   // 🇺🇸 USSTART (2026-12-28) asks for this block's stay-in list and doors by name: taken out with it
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("pcgate_out: the PCGATE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/PCGATE|PCG_|\bpcg[A-Z]/.test(s)) throw new Error("pcgate_out: something of PCGATE is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-28z" };
