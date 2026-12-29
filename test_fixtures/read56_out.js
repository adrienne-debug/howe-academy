/*
 * test_fixtures/read56_out.js — READ56 (the lower poem, play and kinds-of-stories stages and the 5th–6th grade reading
 * skills, Stages 14–22 on the end of the Story Words Path, with the Story words notebook page that follows them and the page
 * in the 6th-grade notebook, 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the tree
 * itself. index.html: the marked block, which sits right after READSKILLS_END and wraps the path's registry row, stwText and
 * stwVis, so no other line changed. notebooks.js: the marked block (right after NB_READSKILLS_END), which wraps swWeek,
 * swBody and swKey, and the two marked lines in generateLincoln. A tree without the block is returned as it is; anything of
 * it left behind throws. read_skills_out.js runs it first (out and nb): READ56 is newer and sits between READSKILLS_END and
 * CLOCKPATH_START.
 *   require("./test_fixtures/read56_out.js").out(indexSrc)
 *   require("./test_fixtures/read56_out.js").nb(notebooksSrc)
 */
"use strict";
function out(s) {
  s = require("./read78_out.js").out(s);   // 📖 READ78 (Stages 23–28 on the end of the same path, 2026-12-28) is newer and wraps the same three: taken out first
  const A = "// READ56_START", B = "// READ56_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("read56_out: READ56 is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/READ56|R56_|_r56[A-Z]/.test(s)) throw new Error("read56_out: something of READ56 is left");
  return s;
}
// the two lines in generateLincoln: the page after the Spelling page, its answers after the Companion's own pages
const LN = [
  '    var swk56 = swWeek(ctx, wn, (typeof lr3 !== "undefined") ? lr3 : null); if (swk56) parts.push(nbTag(ctx, r56ThemePage(LN_UNIT, wn, swk56), "week", "Story words"));   // NB_READ56: the weekly Story words page (Story Words cards, else nothing), after the Spelling page\n',
  '    if (swk56) cp2 += "\\n\\n\\n" + r56ThemeParent(LN_UNIT, wn, swk56);   // NB_READ56: one good answer for each, after the Companion\'s own pages\n'];
function nb(s) {
  s = require("./read78_out.js").nb(s);   // 📖 NB_READ78 (2026-12-28) wraps swWeek, swBody and swKey after this block: taken out first
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  const A = "  // NB_READ56_START", B = "  // NB_READ56_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("read56_out: NB_READ56 is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  LN.forEach(l => { if (s.split(l).length !== 2) throw new Error("read56_out: a generateLincoln line is not there exactly once"); s = s.replace(l, () => ""); });
  if (/NB_READ56|R56_|\br56[A-Z]|swk56/.test(s)) throw new Error("read56_out: something of NB_READ56 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-26x" };
