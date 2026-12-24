/*
 * test_fixtures/vocab_page_out.js — NB_VOCABPAGE (the weekly Word Meanings page, 2026-12-23) taken out of notebooks.js, for a
 * test that rebuilds "the notebook before". The feature is in notebooks.js only (index.html is not changed, so there is no
 * .out and no controlChain). A file without the block is returned as it is; anything unexpected throws.
 * story_words_out.js's nb() runs it first (NB_VOCABPAGE is newer and sits right after NB_STORYWORDS, its lines after swk's).
 *   require("./test_fixtures/vocab_page_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  s = require("./vocab34_out.js").nb(s);   // NB_VOCAB34 is newer: it changed three lines of this block and of its library hook-up
  const A = "  // NB_VOCABPAGE_START", B = "  // NB_VOCABPAGE_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("vocab_page_out: NB_VOCABPAGE is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var vcw = |if \(vcw\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 4) throw new Error("vocab_page_out: " + n + " hook-up lines, not 4");
  s = s.replace(hook, "");
  if (/var vcw|\(vcw\)|vcWeek|VC_WORDS|vcBody|NB_VOCABPAGE/.test(s)) throw new Error("vocab_page_out: something of NB_VOCABPAGE is left");
  return s;
}
module.exports = { nb };
