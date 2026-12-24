/*
 * test_fixtures/word_play_out.js — WORDPLAY (the Word Play page after My Words, 2026-12-23) taken out of notebooks.js, for a test
 * that rebuilds "the notebook before" from the tree itself: the marked block and its four hook-up lines (each a whole line that
 * names wpk). A file without the block is returned as it is; anything of it left behind throws.
 *   require("./test_fixtures/word_play_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  s = require("./spell_path_out.js").nb(s);   // 🐝 NB_SPELL34 (2026-12-24) is newer and draws its Word Play page with this block's box styles: taken out first
  const A = "  // WORDPLAY_START", B = "  // WORDPLAY_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("word_play_out: WORDPLAY is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var wpk = |if \(wpk\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 4) throw new Error("word_play_out: " + n + " hook-up lines, not 4");
  s = s.replace(hook, "");
  if (/wpk|wpWeek|WP_TRICKY|wpBody|WORDPLAY/.test(s)) throw new Error("word_play_out: something of WORDPLAY is left");
  return s;
}
module.exports = { nb };
