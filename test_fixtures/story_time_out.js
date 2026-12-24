/*
 * test_fixtures/story_time_out.js — STORYTIME (the Pre-K/K stages in front of the Story Words Path and the Pre-K/K notebook's
 * weekly Story time page, 2026-12-23) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * index.html: the marked block, which sits right after STORYWORDS_END and wraps the path's registry row and stwText, so no
 * other line changed. notebooks.js: the marked block (right after NB_STORYWORDS_END) and its two hook-up lines in the Pre-K / K
 * engine (each a whole line that names stkw). A tree without the block is returned as it is; anything of it left behind throws.
 * story_words_out.js runs it first (out and nb): STORYTIME is newer and sits between STORYWORDS_END and CLOCKPATH_START.
 *   require("./test_fixtures/story_time_out.js").out(indexSrc)
 *   require("./test_fixtures/story_time_out.js").nb(notebooksSrc)
 */
"use strict";
function out(s) {
  s = require("./read_skills_out.js").out(s);   // 📖 READSKILLS (Stages 5–13, 2026-12-24) is newer and sits right after STORYTIME_END: taken out first
  const A = "// STORYTIME_START", B = "// STORYTIME_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("story_time_out: STORYTIME is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/STORYTIME|STK_|_stkCards|_stkWas/.test(s)) throw new Error("story_time_out: something of STORYTIME is left");
  return s;
}
function nb(s) {
  s = require("./read_skills_out.js").nb(s);   // 📖 NB_READSKILLS (2026-12-24) is newer and sits right after NB_STORYTIME_END: taken out first
  const A = "  // NB_STORYTIME_START", B = "  // NB_STORYTIME_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("story_time_out: NB_STORYTIME is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var stkw = |if \(stkw\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 2) throw new Error("story_time_out: " + n + " hook-up lines, not 2");
  s = s.replace(hook, "");
  if (/stkw|stkWeek|STK_|stkBody|NB_STORYTIME/.test(s)) throw new Error("story_time_out: something of NB_STORYTIME is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24t" };
