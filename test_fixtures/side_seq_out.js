/*
 * test_fixtures/side_seq_out.js — SIDESEQ (➡ a child started on a grade's side stages of the Geography Path goes through
 * them in order, 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The
 * feature is ONE marked block right after GEO56 and nothing else (it wraps ➡'s stage from inside), so the block is cut out
 * whole. A tree without SIDESEQ_START is returned as it is. geo56_out.js takes it out first.
 *   require("./test_fixtures/side_seq_out.js").out(indexSrc)
 */
"use strict";
function out(s) {
  s = require("./geo78_out.js").out(s);   // 🌏 GEO78 (Stages 22–26, 2026-12-28) is newer and sits right after this block: taken out first
  const A = "// SIDESEQ_START", B = "// SIDESEQ_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("side_seq_out: SIDESEQ is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/sseq[A-Z]|SIDESEQ/.test(s)) throw new Error("side_seq_out: something of SIDESEQ is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-28s" };
