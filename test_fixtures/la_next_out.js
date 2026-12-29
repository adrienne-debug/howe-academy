/*
 * test_fixtures/la_next_out.js — LANEXT (Language Arts: Next Steps, 2026-12-24) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. index.html: the one LANEXT block (nothing else of the app changed).
 * notebooks.js: the NB_LANEXT block, its two call lines, and the grown-up line of the 4th-grade notebook put back as it was.
 * A tree without the feature is returned as it is; a change that is no longer found throws (rebuild this file from the diff of
 * the LANEXT lines).
 *   require("./test_fixtures/la_next_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, a, b, who) {
  const i = s.indexOf(a); if (i < 0) return s;
  const j = s.indexOf(b, i);
  if (j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error("la_next_out" + who + ": the block is not there once");
  return s.slice(0, i) + s.slice(j + b.length);
}
const NB = [
  ['    var lanw = lanWeek(ctx, wn); if (lanw) { parts.push(nbTag(ctx, lanLbPage({ name: name, grade: grade, wn: wn, weekDates: weekDates }, lanw), "week", "Grammar")); guide.push(lanLbGuide(lanw)); }   // NB_LANEXT: before End of week (Grammar Practice cards, else nothing)\n', ""],
  ['    var lanw = lanWeek(ctx, wn); if (lanw) pages.push(nbTag(ctx, lanThemePage(UNIT_INSERT_THEMES.ellis, wn, lanw), "week", "Grammar"));   // NB_LANEXT: after the Spelling page, before the daily pages (Grammar Practice cards, else nothing)\n', ""],
  [' + (lanw ? "\\n\\n" + lanThemeParent(UNIT_INSERT_THEMES.ellis, wn, lanw) : "")', ''],   // its own piece of the grown-up line, whatever else is on it (NB_MULDIV's answers come after)
  ['   // NB_LANEXT: the Grammar answers, only with a Grammar page\n', '\n']
];
function out(s) { return cut(s, "// LANEXT_START", "// LANEXT_END\n", ".out"); }
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf("// NB_LANEXT_START") < 0) return s;
  s = cut(s, "  // NB_LANEXT_START", "  // NB_LANEXT_END\n", ".nb");
  NB.forEach((c, i) => { const at = s.indexOf(c[0]); if (at < 0 || s.indexOf(c[0], at + 1) >= 0) throw new Error("la_next_out.nb: change " + i + " not found once"); s = s.slice(0, at) + c[1] + s.slice(at + c[0].length); });
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24n" };
