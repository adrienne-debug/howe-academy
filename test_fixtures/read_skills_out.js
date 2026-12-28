/*
 * test_fixtures/read_skills_out.js — READSKILLS (the 3rd–4th grade reading skills, Stages 5–13 on the end of the Story Words
 * Path, and the Story words notebook page that follows them, 2026-12-24) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself. index.html: the marked block, which sits right after STORYTIME_END and wraps the
 * path's registry row, stwText and stwVis, so no other line changed. notebooks.js: the marked block (right after
 * NB_STORYTIME_END), which wraps swWeek, swBody and swKey, so no other line changed there either. A tree without the block is
 * returned as it is; anything of it left behind throws. story_time_out.js runs it first (out and nb): READSKILLS is newer and
 * sits between STORYTIME_END and CLOCKPATH_START. It runs read56_out.js first itself (out and nb): 📖 READ56 (Stages 14–22,
 * 2026-12-25) is newer and sits right after READSKILLS_END.
 *   require("./test_fixtures/read_skills_out.js").out(indexSrc)
 *   require("./test_fixtures/read_skills_out.js").nb(notebooksSrc)
 */
"use strict";
function out(s) {
  s = require("./read56_out.js").out(s);   // 📖 READ56 (Stages 14–22, 2026-12-25) is newer and sits right after READSKILLS_END: taken out first
  const A = "// READSKILLS_START", B = "// READSKILLS_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("read_skills_out: READSKILLS is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/READSKILLS|RSK_|_rsk[A-Z]/.test(s)) throw new Error("read_skills_out: something of READSKILLS is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./read56_out.js").nb(s);   // 📖 NB_READ56 (2026-12-25) is newer and sits right after NB_READSKILLS_END: taken out first
  const A = "  // NB_READSKILLS_START", B = "  // NB_READSKILLS_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("read_skills_out: NB_READSKILLS is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/NB_READSKILLS|RDK_|\brdk[A-Z]/.test(s)) throw new Error("read_skills_out: something of NB_READSKILLS is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25r" };
