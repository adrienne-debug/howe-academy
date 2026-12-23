/*
 * test_fixtures/stage_front_out.js — STAGEFRONT (friendly names, Start form and "by itself" for the Pre-K/K stages numbered
 * below 1, 2026-12-23) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The feature is
 * one marked block right after STARTER_UNITS_END that wraps functions and edits no other line. A tree without the block is
 * returned as it is; anything of it left behind throws.
 *   require("./test_fixtures/stage_front_out.js").out(indexSrc)
 */
"use strict";
function out(s) {
  const A = "// STAGEFRONT_START", B = "// STAGEFRONT_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("stage_front_out: STAGEFRONT is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/STAGEFRONT|sfWords|sfHolds|sfEarly|sfStartStage|_sfWas/.test(s)) throw new Error("stage_front_out: something of STAGEFRONT is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-25" };
