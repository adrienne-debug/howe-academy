/*
 * test_fixtures/music_path_out.js — MUSICPATH + NB_MUSIC (🎵 the Music Path unit and its weekly Music notebook page,
 * 2026-12-24) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * index.html: one marked block between the starter units and the Units page (it shares no line with any other feature), so taking it out is
 * cutting the block. notebooks.js: one marked block and five hook lines (generatePreK ×2, generateLucy ×2, generateLibrary).
 * A tree without the feature is returned as it is; a piece that is not found exactly once throws.
 *   require("./test_fixtures/music_path_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const A = "// MUSICPATH_START", B = "// MUSICPATH_END\n";
function cut(s, a0, b0, who) {
  const a = s.indexOf(a0), b = s.indexOf(b0, a);
  if (b < 0 || s.indexOf(a0, a + 1) >= 0 || s.indexOf(b0, b + 1) >= 0) throw new Error("music_path_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + b0.length);
}
function out(s) { return s.indexOf(A) < 0 ? s : cut(s, A, B, "MUSICPATH"); }
const NA = "  // NB_MUSIC_START", NB = "  // NB_MUSIC_END\n";
const HOOKS = [
  '    var muw = muWeek(ctx, weekNum); if (muw) parts.push(nbTag(ctx, muJuPage(weekNum, weekDates, muw, P), "week", "Music"));   // NB_MUSIC: the weekly Music page (Music cards, else nothing; the Animal study page stays last)\n',
  '    if (muw) parent = parent.slice(0, parent.lastIndexOf("\\n</body>")) + "\\n" + muJuAnswers(weekNum, weekDates, muw, T) + "\\n</body>\\n</html>";   // NB_MUSIC: what a right page looks like, in the guide\n',
  '    var muw = muWeek(ctx, wn); if (muw) parts.push(nbTag(ctx, muLuPage(wn, weekDates, muw), "week", "Music"));   // NB_MUSIC: the weekly Music page (Music cards, else nothing); before the paper dolls\n',
  '    if (muw) companion += "\\n" + muLuCompanion(wn, weekDates, muw);   // NB_MUSIC: what a right page looks like, on a Companion page of its own\n',
  '    var muw = muWeek(ctx, wn); if (muw) { parts.push(nbTag(ctx, muLbPage({ name: name, grade: grade, wn: wn, weekDates: weekDates }, muw), "week", "Music")); guide.push(muLbGuide(muw)); }   // NB_MUSIC: before End of week (Music cards, else nothing)\n'
];
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf(NA) < 0) return s;
  s = cut(s, NA, NB, "NB_MUSIC");
  HOOKS.forEach((h) => { if (s.split(h).length !== 2) throw new Error("music_path_out: a NB_MUSIC hook line is not found once"); s = s.replace(h, ""); });
  return s;
}
module.exports = { out, nb, HOOKS, controlChain: "2026-12-24m" };
