/*
 * test_fixtures/science_prek_out.js — SCIPREK + NB_SCIPK (🌱 the Pre-K–K stages in front of Science Starters and their First
 * Science notebook page, 2026-12-23) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * index.html: one marked block inside SCISTART (it shares no line with any other feature), so taking it out is cutting the
 * block. notebooks.js: one marked block and two hook lines in generatePreK. A tree without the feature is returned as it is;
 * a piece that is not found exactly once throws.
 *   require("./test_fixtures/science_prek_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const A = "// SCIPREK_START", B = "// SCIPREK_END\n";
function cut(s, a0, b0, who) {
  const a = s.indexOf(a0), b = s.indexOf(b0, a);
  if (b < 0 || s.indexOf(a0, a + 1) >= 0 || s.indexOf(b0, b + 1) >= 0) throw new Error("science_prek_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + b0.length);
}
function out(s) { return s.indexOf(A) < 0 ? s : cut(s, A, B, "SCIPREK"); }
const NA = "  // NB_SCIPK_START", NB = "  // NB_SCIPK_END\n";
const H1 = '    var scipk = sckWeek(ctx, days, weekNum); if (scipk) css += ((rplay || wwork || astudy) ? "" : RP_CSS) + SCK_CSS;   // NB_SCIPK: the weekly First Science page (a kid with Pre-K–K Science cards), else null → nothing new\n';
const H2 = '    if (scipk) parts.push(nbTag(ctx, sckPage(weekNum, weekDates, scipk, P), "week", "First science"));   // NB_SCIPK: before Animal study (that page stays last)\n';
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf(NA) < 0) return s;
  s = cut(s, NA, NB, "NB_SCIPK");
  [H1, H2].forEach((h) => { if (s.split(h).length !== 2) throw new Error("science_prek_out: a NB_SCIPK hook line is not found once"); s = s.replace(h, ""); });
  return s;
}
module.exports = { out, nb, H1, H2, controlChain: "2026-12-23p" };
