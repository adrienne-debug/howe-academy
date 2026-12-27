/*
 * test_fixtures/holiday_save_out.js — HOLIDAYSAVE (🎄 the monthly Christmas savings question, Andrew's ask 2026-12-26) taken out of
 * index.html, for the control tests that rebuild "the app before" from the tree itself (control_chain.js).
 * Three whole pieces: the marked block, the red number's line, the 🔴 Now line. A tree without it is returned as it is; a piece that
 * is not there exactly once throws.
 */
"use strict";
const PIECES = [/\/\/ HOLIDAYSAVE_START[^]*?\/\/ HOLIDAYSAVE_END\n/g, / {2}try\{ if\(hsvReady\(\)\)\{[^\n]*\/\/ 🎄 HOLIDAYSAVE\n/g, / {2}try\{ if\(typeof hsvNowHTML[^\n]*\/\/ 🎄 HOLIDAYSAVE: [^\n]*\n/g];
function out(s) {
  if (s.indexOf("HOLIDAYSAVE") < 0) return s;
  PIECES.forEach(function (re) { const n = (s.match(re) || []).length; if (n !== 1) throw new Error("holiday_save_out: " + re + " found " + n + " times"); s = s.replace(re, ""); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26t" };
