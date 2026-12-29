/*
 * test_fixtures/music78_out.js — MUSIC78 + NB_MUSIC78 (🎵 the Music Path's 7th–8th grade stages 11–17 and the weekly Music
 * page following them, 2026-12-28) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * index.html: one marked block, the last thing inside MUSICPATH, that shares no line with any other feature. notebooks.js: one
 * marked block, the last thing inside NB_MUSIC, with no hook line (it wraps muWeek, muBody and muKey itself). So taking the
 * feature out is cutting the two blocks. A tree without a block is returned as it is; a block that is not found exactly once,
 * or anything of it left behind, throws. music_path_out.js cuts the outer blocks whole, so it needs nothing from here;
 * test_music_path.js reads the tree through these first.
 *   require("./test_fixtures/music78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("music78_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = cut(s, "// MUSIC78_START", "// MUSIC78_END\n", "MUSIC78");
  if (/MUSIC78|MUS78|mus78/.test(s)) throw new Error("music78_out: something of MUSIC78 is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_MUSIC78_START", "  // NB_MUSIC78_END\n", "NB_MUSIC78");
  if (/MUSIC78|\bM78_|\bm78[A-Z]|\bm78-/.test(s)) throw new Error("music78_out: something of NB_MUSIC78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28m" };
