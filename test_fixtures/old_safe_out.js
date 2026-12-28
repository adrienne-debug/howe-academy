/*
 * test_fixtures/old_safe_out.js — OLDSAFE (nothing old takes over something new, 2026-12-27) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the block, its one line in initFb, and the /*OLDSAFE … pairs at the head of the jobs that wait.
 * A tree without it is returned as it is; a change no longer found as often as it was made throws.
 *   require("./test_fixtures/old_safe_out.js").out(indexSrc)
 */
"use strict";
const A = "// OLDSAFE_START", B = "// OLDSAFE_END\n", LINE = /^ +try\{ if\(typeof osAttach==="function"\) osAttach\(db\); \}catch\(eOS\)\{\}.*\n/m, N = 22;
const SAT = '      // Firebase empty but this device has local choices — sync them up (listener refires)\n      r15.set(coManualSat[wk]);\n      return;\n';
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("old_safe_out: the OLDSAFE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (!LINE.test(s)) throw new Error("old_safe_out: the line in initFb is not found");
  s = s.replace(LINE, "");
  let n = 0, sat = 0;
  s = s.replace(/\/\*OLDSAFE\*\/([\s\S]*?)\/\*OLDSAFE_\*\//g, function (_, x) { if (/the last card was taken off Saturday/.test(x)) { sat++; return SAT; } n++; return ""; });
  if (n !== N || sat !== 1) throw new Error("old_safe_out: " + n + " waiting jobs and " + sat + " Saturday line found, not " + N + " and 1");
  return s;
}
module.exports = { out, controlChain: "2026-12-29p" };
