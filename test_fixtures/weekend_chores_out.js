/*
 * test_fixtures/weekend_chores_out.js — WKNDCAD (every-N-days chores keep their rhythm over the weekend, 2026-12-26) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself. A tree without it is returned as it is; a change no longer
 * found exactly once throws.
 *   require("./test_fixtures/weekend_chores_out.js").out(indexSrc)
 */
"use strict";
const A = "// WKNDCAD_START", B = "// WKNDCAD_END\n";
const SWAPS = [
  ['    if(num==null||(typeof cadWkndOld==="function"&&cadWkndOld(dn,_ndIso(k)))) continue;   // WKNDCAD\n', '    if(num==null) continue;\n']
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("weekend_chores_out: the WKNDCAD block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  SWAPS.forEach(([now, was]) => { if (s.split(now).length !== 2) throw new Error("weekend_chores_out: not found once: " + now.slice(0, 80)); s = s.replace(now, () => was); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26z" };
