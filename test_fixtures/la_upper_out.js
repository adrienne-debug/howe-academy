/*
 * test_fixtures/la_upper_out.js — LAUPPER (Language Arts: Upper Steps, 2026-12-25) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. index.html: the one LAUPPER block (nothing else of the app changed).
 * notebooks.js: the NB_LAUPPER block and its three call lines (the library's, and the 6th-grade notebook's page and answers).
 * A tree without the feature is returned as it is; a change that is no longer found throws (rebuild this file from the diff of
 * the LAUPPER lines).
 *   require("./test_fixtures/la_upper_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, a, b, who) {
  const i = s.indexOf(a); if (i < 0) return s;
  const j = s.indexOf(b, i);
  if (j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error("la_upper_out" + who + ": the block is not there once");
  return s.slice(0, i) + s.slice(j + b.length);
}
const NB = [
  ['    var lauw = lauWeek(ctx, wn); if (lauw) { parts.push(nbTag(ctx, lauLbPage({ name: name, grade: grade, wn: wn, weekDates: weekDates }, lauw), "week", "Upper grammar")); guide.push(lauLbGuide(lauw)); }   // NB_LAUPPER: right after the Grammar page, before End of week (Upper Grammar Practice cards, else nothing)\n', ""],
  ['    var lauw = lauWeek(ctx, wn); if (lauw) parts.push(nbTag(ctx, lauThemePage(UNIT_INSERT_THEMES.lincoln, wn, lauw), "week", "Upper grammar"));   // NB_LAUPPER: after the Spelling page, before the daily pages (Upper Grammar Practice cards, else nothing)\n', ""],
  ['    if (lauw) cp2 += "\\n\\n\\n" + lauThemeParent(UNIT_INSERT_THEMES.lincoln, wn, lauw);   // NB_LAUPPER: the Upper grammar answers, only with an Upper grammar page\n', ""]
];
function out(s) { return cut(s, "// LAUPPER_START", "// LAUPPER_END\n", ".out"); }
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf("// NB_LAUPPER_START") < 0) return s;
  s = cut(s, "  // NB_LAUPPER_START", "  // NB_LAUPPER_END\n", ".nb");
  NB.forEach((c, i) => { const at = s.indexOf(c[0]); if (at < 0 || s.indexOf(c[0], at + 1) >= 0) throw new Error("la_upper_out.nb: change " + i + " not found once"); s = s.slice(0, at) + c[1] + s.slice(at + c[0].length); });
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-27u" };
