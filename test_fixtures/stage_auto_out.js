/*
 * test_fixtures/stage_auto_out.js — STAGEAUTO (➡ the next stage starts by itself when the kid is ready, with a Mom's Day
 * heads-up; Dad's ask 2026-12-18) taken out of index.html, for the control tests that compare this tree with the tree it grew
 * from byte for byte. Four pieces: the block, the after-drill line, the Mom's Day line and the kid-row line. A tree without the
 * feature is returned as it is.
 */
"use strict";
function out(s) {
  s = require("./pcgate_out.js").out(s);   // 👀 PCGATE (2026-12-28) adds its note to this block's Mom's Day heads-up by name: taken out first
  s = require("./look_back_out.js").app(s);   // NBPAPER (2026-12-27) calls saAfterDrill by name: taken out first
  s = require("./stage_front_out.js").out(s);   // STAGEFRONT (2026-12-23) is newer and wraps this block's row and rule by name: taken out first
  if (s.indexOf("// STAGEAUTO_START") < 0) return s;
  const a = s.indexOf("// STAGEAUTO_START"), e = "// STAGEAUTO_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("stage_auto_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  s = s.replace(/^  try\{ if\(typeof saAfterDrill==="function"\) saAfterDrill\(kid\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^  try\{ if\(typeof saMomDayHtml==="function"\) h\+=saMomDayHtml\(\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^    if\(ss&&typeof saRowHtml==="function"\) inner\+=saRowHtml\(u,kid,isMom\);[^\n]*\n/m, "");
  if (/STAGEAUTO|saAfterDrill|saMomDayHtml|saRowHtml/.test(s)) throw new Error("stage_auto_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-18c" };
