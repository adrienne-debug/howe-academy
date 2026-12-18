/*
 * test_fixtures/pack_auto_out.js — PACKAUTO (🧮 Numbers 21–100 starts by itself once every first number 1–20 is open, with a
 * Mom's Day line; Dad's ask 2026-12-18) taken out of index.html, for the control tests that compare this tree with the tree it
 * grew from byte for byte. Three pieces: the block, the after-drill line and the Mom's Day line. A tree without the feature is
 * returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// PACKAUTO_START") < 0) return s;
  const a = s.indexOf("// PACKAUTO_START"), e = "// PACKAUTO_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("pack_auto_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  s = s.replace(/^  try\{ if\(typeof paAfterDrill==="function"\) paAfterDrill\(kid\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^  try\{ if\(typeof paMomDayHtml==="function"\) h\+=paMomDayHtml\(\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  if (/PACKAUTO|paAfterDrill|paMomDayHtml|paDue|paGo\b/.test(s)) throw new Error("pack_auto_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-18d" };
